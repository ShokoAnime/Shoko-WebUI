import { formatFolderPath } from '@/components/Utilities/constants';
import { extractFileNameFromPath } from '@/core/util';
import useManagedFolderName from '@/hooks/useManagedFolderName';

import type { FileType } from '@/core/types/api/file';

// Enough to keep the episode number, tags, hash and extension in view
const TAIL_LENGTH = 30;

/** A file name that gives up its middle when space runs out. */
const LinkFileName = ({ file }: { file: FileType }) => {
  const { fileName = '', relativePath } = extractFileNameFromPath(file.Locations[0]?.RelativePath ?? '');
  const folderName = useManagedFolderName(file.Locations[0]?.ManagedFolderID);
  const splitAt = Math.max(fileName.length - TAIL_LENGTH, 0);

  return (
    <div
      className="flex min-w-0 whitespace-pre"
      data-tooltip-id="tooltip"
      data-tooltip-content={`${formatFolderPath(folderName, relativePath)}/${fileName}`}
      data-tooltip-delay-show={500}
    >
      {splitAt > 0 && <span className="overflow-hidden text-ellipsis">{fileName.slice(0, splitAt)}</span>}
      <span className="shrink-0">{fileName.slice(splitAt)}</span>
    </div>
  );
};

export default LinkFileName;
