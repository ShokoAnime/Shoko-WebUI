import type { ReactNode } from 'react';
import prettyBytes from 'pretty-bytes';

import OpenFolderButton from '@/components/Companion/OpenFolderButton';
import { extractFileNameFromPath, formatDate, getManagedFolderName } from '@/core/util';
import { resolveFileFolderPath } from '@/core/utilities/companion';
import getFileHash from '@/core/utilities/getFileHash';

import type { EpisodeType } from '@/core/types/api/episode';
import type { FileType } from '@/core/types/api/file';
import type { ManagedFolderType } from '@/core/types/api/managed-folder';
import type { ReleaseManagementSeriesType, SeriesType } from '@/core/types/api/series';

export type UtilityHeaderType<T extends EpisodeType | FileType | SeriesType | ReleaseManagementSeriesType> = {
  id: string;
  name: string;
  className: string;
  item: (_: T) => ReactNode;
};

export const criteriaMap = {
  managedFolder: 'ManagedFolderName',
  filename: 'FileName',
  crc32: 'CRC32',
  size: 'FileSize',
  created: 'CreatedAt',
  status: null,
} as const;

export const getManagedFolderColumn = (managedFolders: ManagedFolderType[]): UtilityHeaderType<FileType> => ({
  id: 'managedFolder',
  name: 'Managed Folder',
  className: 'w-46',
  item: (file) => {
    const managedFolder = getManagedFolderName(managedFolders, file?.Locations[0]?.ManagedFolderID);

    return (
      <div
        className="truncate"
        data-tooltip-id="tooltip"
        data-tooltip-content={managedFolder}
        data-tooltip-delay-show={500}
      >
        {managedFolder}
      </div>
    );
  },
});

/** Standard display label pairing the managed folder name with the folder-relative path. */
export const formatFolderPath = (folderName: string, relativePath: string) => (
  folderName ? `${folderName} - ${relativePath}` : relativePath
);

export const getFileNameColumn = (
  managedFolders?: ManagedFolderType[],
  showManagedFolderName = true,
): UtilityHeaderType<FileType> => ({
  id: 'filename',
  name: 'Filename',
  className: 'line-clamp-2 grow basis-0 overflow-hidden',
  item: (file) => {
    const path = file.Locations[0]?.RelativePath ?? '';
    const { fileName, relativePath } = extractFileNameFromPath(path);
    const folderName = managedFolders && showManagedFolderName
      ? getManagedFolderName(managedFolders, file?.Locations[0]?.ManagedFolderID)
      : '';
    const folderPath = resolveFileFolderPath(file.Locations[0], managedFolders);
    return (
      <div
        className="flex items-center justify-between gap-x-2"
        data-tooltip-id="tooltip"
        data-tooltip-content={path}
        data-tooltip-delay-show={500}
      >
        <div className="flex min-w-0 flex-col">
          <span className="line-clamp-1 text-sm font-semibold opacity-65">
            {formatFolderPath(folderName, relativePath)}
          </span>
          <span className="line-clamp-1">
            {fileName}
          </span>
        </div>
        <OpenFolderButton path={folderPath} />
      </div>
    );
  },
});

export const getStaticColumns = (managedFolders?: ManagedFolderType[]): UtilityHeaderType<FileType>[] => [
  getFileNameColumn(managedFolders, false),
  {
    id: 'crc32',
    name: 'CRC32',
    className: 'w-32',
    item: file => getFileHash(file, 'CRC32'),
  },
  {
    id: 'size',
    name: 'Size',
    className: 'w-24',
    item: file => prettyBytes(file.Size, { binary: true }),
  },
  {
    id: 'created',
    name: 'Created',
    className: 'w-60',
    item: file => formatDate(file.Created, 'MMMM DD YYYY, HH:mm'),
  },
];

export const staticColumns: UtilityHeaderType<FileType>[] = getStaticColumns();
