// Mirrors Microsoft.Extensions.Logging.LogLevel as serialized by the server (StringEnumConverter).
export type LogLevelType = 'Trace' | 'Debug' | 'Information' | 'Warning' | 'Error' | 'Critical' | 'None';

export type LogDownloadFormatType = 'simple' | 'full' | 'json';

export type LogEventType = {
  TimeStamp: string;
  Level: LogLevelType;
  ThreadID?: number;
  ProcessID?: number;
  Logger?: string;
  Caller?: string;
  Message: string;
  Exception?: string;
};

export type LogReadResultType = {
  NextOffset: number | null;
  Entries: LogEventType[];
};

export type LogFileType = {
  ID: string;
  Date: string;
  DailyNumber: number;
  Name: string;
  Size: number;
  IsCurrent: boolean;
  IsCompressed: boolean;
  // Legacy files can only be downloaded, the server can't read them.
  Format: 'jsonl' | 'legacy';
  LastModifiedAt: string;
};

export type LogsSearchParamsType = {
  // Without a file, the full log history (search) or the live view (download) is meant.
  file?: LogFileType;
  search: string;
  levels: Set<LogLevelType>;
};
