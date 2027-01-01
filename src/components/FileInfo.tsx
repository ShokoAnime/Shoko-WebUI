import type { MouseEvent } from 'react';
import { mdiClipboardOutline } from '@mdi/js';
import Icon from '@mdi/react';
import prettyBytes from 'pretty-bytes';

import OpenFolderButton from '@/components/Companion/OpenFolderButton';
import { copyToClipboard, formatDate } from '@/core/util';
import getEd2kLink from '@/core/utilities/getEd2kLink';
import useMediaInfo from '@/hooks/useMediaInfo';

import type { FileType } from '@/core/types/api/file';

const FileInfo = ({ compact, file }: { compact?: boolean, file: FileType }) => {
  const mediaInfo = useMediaInfo(file);

  const hash = getEd2kLink(file);
  const handleCopy = (event: MouseEvent<HTMLDivElement>) => {
    event.stopPropagation();
    copyToClipboard(hash, 'ED2K hash').catch(console.error);
  };

  return (
    <div className="flex flex-col gap-y-6">
      <div className="flex flex-col gap-y-4">
        {!compact && <div className="text-xl font-semibold opacity-65">File Details</div>}
        <div className="flex flex-col gap-y-1">
          <div className="flex">
            <div className="min-w-37.5 font-semibold">File Name</div>
            {mediaInfo.Name}
          </div>
          <div className="flex">
            <div className="min-w-37.5 font-semibold">Location</div>
            <div className="flex min-w-0 items-center gap-x-2">
              <span className="break-all">{mediaInfo.Location}</span>
              <OpenFolderButton path={mediaInfo.Location} />
            </div>
          </div>
          <div className="flex">
            <div className="min-w-37.5 font-semibold">Size</div>
            {prettyBytes(mediaInfo.Size, { binary: true })}
          </div>
          <div className="flex">
            <div className="min-w-37.5 font-semibold">Group</div>
            {mediaInfo.Group}
          </div>
          <div className="flex">
            <div className="min-w-37.5 font-semibold">Video</div>
            {mediaInfo.VideoInfo.join(' | ')}
          </div>
          <div className="flex">
            <div className="min-w-37.5 font-semibold">Audio</div>
            {mediaInfo.AudioInfo.join(' | ')}
          </div>
          <div className="flex">
            <div className="min-w-37.5 font-semibold">Subtitles</div>
            {mediaInfo.SubtitleInfo || 'N/A'}
          </div>
          <div className="flex">
            <div className="min-w-37.5 font-semibold">Chapters</div>
            {mediaInfo.Chapters ? 'Yes' : 'No'}
          </div>
          <div className="flex">
            <div className="min-w-37.5 font-semibold">Imported At</div>
            {formatDate(file.Imported, 'MMMM Do, YYYY | HH:mm') || 'N/A'}
          </div>
          {compact && (
            <div className="flex">
              <div className="min-w-37.5 font-semibold">CRC</div>
              {mediaInfo.Hashes.CRC32 ?? ''}
            </div>
          )}
        </div>
      </div>

      {!compact && (
        <div className="flex flex-col gap-y-4">
          <div className="text-xl font-semibold opacity-65">File Hashes</div>
          <div className="flex flex-col gap-y-1">
            <div className="flex">
              <div className="min-w-37.5 font-semibold">ED2K</div>
              <div className="flex gap-x-2">
                {mediaInfo.Hashes.ED2K ?? ''}
                <div className="cursor-pointer text-panel-icon-action" onClick={handleCopy}>
                  <Icon path={mdiClipboardOutline} size={1} />
                </div>
              </div>
            </div>
            <div className="flex">
              <div className="min-w-37.5 font-semibold">CRC</div>
              {mediaInfo.Hashes.CRC32 ?? ''}
            </div>
            <div className="flex">
              <div className="min-w-37.5 font-semibold">SHA1</div>
              {mediaInfo.Hashes.SHA1 ?? ''}
            </div>
            <div className="flex">
              <div className="min-w-37.5 font-semibold">MD5</div>
              {mediaInfo.Hashes.MD5 ?? ''}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default FileInfo;
