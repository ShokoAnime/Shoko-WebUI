import { useMutation } from '@tanstack/react-query';

import { axios } from '@/core/axios';
import { dayjs, downloadBlob } from '@/core/util';

import type { LogDownloadFormatType, LogsSearchParamsType } from '@/core/react-query/logging/types';

type LogsDownloadParamsType = LogsSearchParamsType & { format?: LogDownloadFormatType };

export const useLogsDownloadMutation = () =>
  useMutation<Blob, unknown, LogsDownloadParamsType>({
    mutationFn: ({ file, format, levels, search }) => {
      // Same derivation as filtersActive in LogsPage: without a selected file, any active
      // filter switches from the current-file download to a range download.
      const filtersActive = levels.size > 0 || search !== '';
      const url = file
        ? `Logging/File/${file.ID}/Download`
        : `Logging/${filtersActive ? 'Range' : 'File/Current'}/Download`;
      return axios.get(url, {
        responseType: 'blob',
        params: {
          format,
          level: [...levels].sort().join(',') || undefined,
          message: search || undefined,
        },
      });
    },
    onSuccess: (blob, { file, format }) => {
      // The shared axios instance unwraps response.data in an interceptor, so the
      // Content-Disposition header (and its server-side filename) is not reachable;
      // derive a local filename instead.
      const name = file
        ? `${file.Date}${file.DailyNumber > 0 ? `_${file.DailyNumber}` : ''}`
        : dayjs().format('YYYY-MM-DD_HH-mm-ss');
      let ending = file ? '.log' : '.txt';
      // The server sends legacy files as they are, and anything else as `simple` unless told otherwise.
      if (format === 'json') ending = '.jsonl';
      else if (file?.Format !== 'legacy') ending = `-${format ?? 'simple'}${ending}`;
      downloadBlob(blob, `shoko-logs-${name}${ending}`);
    },
  });
