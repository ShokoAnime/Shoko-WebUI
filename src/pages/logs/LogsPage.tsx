import { useState } from 'react';
import { mdiArrowVerticalLock, mdiFilterRemoveOutline, mdiMagnify } from '@mdi/js';
import cx from 'classnames';
import { useImmer } from 'use-immer';
import { useDebounceValue } from 'usehooks-ts';

import Button from '@/components/Input/Button';
import IconButton from '@/components/Input/IconButton';
import Input from '@/components/Input/Input';
import { toServerSearch } from '@/core/react-query/logging/helpers';
import { useLogsDownloadMutation } from '@/core/react-query/logging/mutations';
import { useLogFilesQuery, useLogsQuery } from '@/core/react-query/logging/queries';
import toast from '@/core/toast';
import { formatThousand } from '@/core/util';
import LogDownloadButton from '@/pages/logs/LogDownloadButton';
import LogFileSelect from '@/pages/logs/LogFileSelect';
import LogLegacyFileView from '@/pages/logs/LogLegacyFileView';
import LogLevelChip from '@/pages/logs/LogLevelChip';
import LogLiveView from '@/pages/logs/LogLiveView';
import LogSearchView from '@/pages/logs/LogSearchView';

import type { LogDownloadFormatType, LogLevelType } from '@/core/react-query/logging/types';

// `None` is MEL enum completeness only — the server never emits it, so it's not
// offered as a filter here.
const logLevels: LogLevelType[] = ['Trace', 'Debug', 'Information', 'Warning', 'Error', 'Critical'];

const LogsPage = () => {
  const logLines = useLogsQuery().data;
  const files = useLogFilesQuery().data ?? [];
  const { isPending: isDownloading, mutate: downloadLogs } = useLogsDownloadMutation();

  const [selectedFileId, setSelectedFileId] = useState('');
  const [scrollToBottom, setScrollToBottom] = useState(true);
  const [search, setSearch] = useState('');
  const [debouncedSearch] = useDebounceValue(search.trim(), 250);
  const [activeLevels, setActiveLevels] = useImmer<Set<LogLevelType>>(new Set());

  // Undefined means live, including when the selected file is no longer in the list.
  const selectedFile = files.find(file => file.ID === selectedFileId);
  const isLegacyFile = selectedFile?.Format === 'legacy';

  // Live mode shows the SignalR tail; any active filter (debounced search text or level chips)
  // switches to server-side search over the full history. With a file selected, filters apply
  // to that file only.
  const filtersActive = !isLegacyFile && (debouncedSearch !== '' || activeLevels.size > 0);
  const isLive = !selectedFile && !filtersActive;

  let subtitle = `${formatThousand(logLines.length)} lines in the live tail`;
  if (selectedFile) subtitle = `Viewing ${selectedFile.Name}`;
  else if (filtersActive) subtitle = 'Searching the full log history on the server';

  const toggleLevel = (level: LogLevelType) => {
    setActiveLevels((draft) => {
      if (draft.has(level)) {
        draft.delete(level);
      } else {
        draft.add(level);
      }
    });
  };

  const clearFilters = () => {
    setSearch('');
    setActiveLevels(new Set());
  };

  const handleDownload = (format?: LogDownloadFormatType) => {
    downloadLogs({
      file: selectedFile,
      format,
      levels: isLegacyFile ? new Set() : activeLevels,
      search: isLegacyFile ? '' : toServerSearch(debouncedSearch),
    }, {
      onError: () => toast.error('Failed to download logs.'),
    });
  };

  return (
    <>
      <title>Logs | Shoko</title>
      <div className="flex grow flex-col gap-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-lg border border-panel-border bg-panel-background p-6">
          <div className="flex flex-col">
            <div className="text-xl font-semibold">
              Logs
            </div>
            <div className="text-sm opacity-65">
              {subtitle}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <LogFileSelect files={files} value={selectedFile?.ID ?? ''} onChange={setSelectedFileId} />
            <div className="flex items-center gap-1">
              {logLevels.map(level => (
                <Button
                  key={level}
                  onClick={() => toggleLevel(level)}
                  disabled={isLegacyFile}
                  tooltip={`${activeLevels.has(level) ? 'Hide' : 'Show'} ${level} logs`}
                >
                  <LogLevelChip level={level} active={activeLevels.has(level)} />
                </Button>
              ))}
            </div>

            <Input
              id="search"
              type="text"
              placeholder="Search..."
              startIcon={mdiMagnify}
              value={search}
              onChange={event => setSearch(event.target.value)}
              inputClassName="py-2!"
              disabled={isLegacyFile}
            />
            <IconButton
              icon={mdiFilterRemoveOutline}
              buttonType="secondary"
              buttonSize="normal"
              disabled={!filtersActive}
              onClick={clearFilters}
              tooltip="Clear filters"
            />
            <LogDownloadButton
              formatDisabled={isLegacyFile}
              isDownloading={isDownloading}
              onDownload={handleDownload}
            />
            <IconButton
              icon={mdiArrowVerticalLock}
              buttonType="secondary"
              buttonSize="normal"
              disabled={!isLive}
              className={cx(scrollToBottom ? 'text-panel-icon-action' : 'text-panel-text!')}
              onClick={() => setScrollToBottom(prev => !prev)}
              tooltip={`${scrollToBottom ? 'Disable' : 'Enable'} scroll to bottom`}
            />
          </div>
        </div>

        <div className="flex grow rounded-lg border border-panel-border bg-panel-background p-6">
          {isLive && (
            <LogLiveView
              logLines={logLines}
              scrollToBottom={scrollToBottom}
              setScrollToBottom={setScrollToBottom}
            />
          )}
          {isLegacyFile && <LogLegacyFileView isDownloading={isDownloading} onDownload={() => handleDownload()} />}
          {!isLive && !isLegacyFile && (
            <LogSearchView
              key={selectedFile?.ID ?? 'history'}
              file={selectedFile}
              search={debouncedSearch}
              activeLevels={activeLevels}
              onClearFilters={clearFilters}
            />
          )}
        </div>
      </div>
    </>
  );
};

export default LogsPage;
