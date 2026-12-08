import { useMutation } from '@tanstack/react-query';

import { axios } from '@/core/axios';
import { dayjs, downloadBlob } from '@/core/util';

import type { LogFileType, LogsSearchParamsType } from '@/core/react-query/logging/types';

export const useLogsDownloadMutation = () =>
  useMutation<Blob, unknown, LogsSearchParamsType & { file?: LogFileType }>({
    mutationFn: ({ file, levels, search }) => {
      // Same derivation as filtersActive in LogsPage: without a selected file, any active
      // filter switches from the current-file download to a range download.
      const filtersActive = levels.size > 0 || search !== '';
      const url = file
        ? `Logging/File/${file.ID}/Download`
        : `Logging/${filtersActive ? 'Range' : 'File/Current'}/Download`;
      return axios.get(url, {
        responseType: 'blob',
        params: filtersActive
          ? {
            level: [...levels].sort().join(',') || undefined,
            message: search || undefined,
          }
          : undefined,
      });
    },
    onSuccess: (blob, { file }) => {
      // The shared axios instance unwraps response.data in an interceptor, so the
      // Content-Disposition header (and its server-side filename) is not reachable;
      // derive a local filename instead.
      const suffix = file
        ? `${file.Date}${file.DailyNumber > 0 ? `_${file.DailyNumber}` : ''}.log`
        : `${dayjs().format('YYYY-MM-DD_HH-mm-ss')}.txt`;
      downloadBlob(blob, `shoko-logs-${suffix}`);
    },
  });
