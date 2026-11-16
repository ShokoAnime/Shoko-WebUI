import { useEffect } from 'react';
import { HttpTransportType, HubConnectionBuilder, JsonHubProtocol, LogLevel } from '@microsoft/signalr';
import { useInfiniteQuery, useQuery } from '@tanstack/react-query';

import { axios } from '@/core/axios';
import queryClient, { invalidateQueries } from '@/core/react-query/queryClient';
import { useSelector } from '@/core/store';

import type {
  LogEventType,
  LogFileType,
  LogReadResultType,
  LogsSearchParamsType,
} from '@/core/react-query/logging/types';

const logsQueryKey = ['logs'];
const logFilesQueryKey = ['logs', 'files'];

const useLogsSubscription = () => {
  // In setup and failure mode the log hub takes the setup token, when the server asks for one, over the apikey.
  const apikey = useSelector(state => state.setupToken.token || state.apiSession.apikey);

  useEffect(() => {
    const connectionLogHub = '/signalr/logging';
    const protocol = new JsonHubProtocol();
    // oxlint-disable-next-line no-bitwise -- allow the transport to fall back to LongPolling if it needs to
    const transport: HttpTransportType = HttpTransportType.WebSockets | HttpTransportType.LongPolling;
    const options = {
      transport,
      logMessageContent: true,
      logger: LogLevel.Warning,
      accessTokenFactory: () => apikey,
    };

    const connectionLog = new HubConnectionBuilder().withUrl(connectionLogHub, options).withHubProtocol(protocol)
      .withAutomaticReconnect([5000, 15000, 30000, 60000, 90000])
      .build();

    connectionLog.onreconnected(() => {
      // The server re-sends GetBacklog on every connect; reset the tail so the
      // fresh backlog replaces the stale one instead of duplicating entries.
      queryClient.setQueryData(logsQueryKey, []);
    });

    connectionLog.on(
      'GetBacklog',
      (lines: LogEventType[]) => {
        queryClient.setQueryData(
          logsQueryKey,
          (oldData: LogEventType[] | undefined) => (oldData ? [...oldData, ...lines] : lines),
        );
      },
    );

    connectionLog.on(
      'Log',
      (line: LogEventType) => {
        queryClient.setQueryData(
          logsQueryKey,
          (oldData: LogEventType[] | undefined) => (oldData ? [...oldData, line] : [line]),
        );
      },
    );

    connectionLog.start().catch(console.error);

    return () => {
      connectionLog.stop().catch(console.error);
    };
  }, [apikey]);
};

export const useLogsQuery = () => {
  useLogsSubscription();
  return useQuery<LogEventType[]>({
    queryKey: logsQueryKey,
    queryFn: () => [],
    initialData: [],
    staleTime: Infinity,
    gcTime: Infinity,
  });
};

export const useLogFilesQuery = () =>
  useQuery<LogFileType[]>({
    queryKey: logFilesQueryKey,
    queryFn: () => axios.get('Logging/File'),
  });

export const useLogsSearchQuery = ({ file, levels, search }: LogsSearchParamsType) => {
  const fileId = file?.ID;
  // Sets serialize to {} in the query key hash, so derive a stable, content-sensitive string instead.
  // Sorted so any chip-toggle order produces the same key.
  const levelKey = [...levels].sort().join(',');
  return useInfiniteQuery<LogReadResultType>({
    queryKey: ['logs', 'search', { fileId, search, levels: levelKey }],
    queryFn: async ({ pageParam }) => {
      try {
        return await axios.get(fileId ? `Logging/File/${fileId}/Read` : 'Logging/Range/Read', {
          params: {
            offset: pageParam,
            limit: 100,
            descending: false,
            // Server expects a comma-separated list of LogLevel names; omitted params are inactive filters.
            level: levelKey || undefined,
            message: search || undefined,
          },
        });
      } catch (error) {
        // A file's ID changes when the server compresses it, so the list may be out of date.
        if (fileId) invalidateQueries(logFilesQueryKey);
        throw error;
      }
    },
    getNextPageParam: lastPage => lastPage.NextOffset ?? undefined,
    initialPageParam: 0,
  });
};
