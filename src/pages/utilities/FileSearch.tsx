import { useMemo, useState } from 'react';
import type { MouseEvent } from 'react';
import { Link } from 'react-router';
import {
  mdiChevronLeft,
  mdiChevronRight,
  mdiClipboardOutline,
  mdiCloseCircleOutline,
  mdiCreation,
  mdiDatabaseSearchOutline,
  mdiDatabaseSyncOutline,
  mdiFileDocumentEditOutline,
  mdiLoading,
  mdiMagnify,
  mdiMinusCircleOutline,
  mdiOpenInNew,
  mdiRefresh,
} from '@mdi/js';
import Icon from '@mdi/react';
import cx from 'classnames';
import { forEach, reverse } from 'lodash';
import prettyBytes from 'pretty-bytes';

import OpenFolderButton from '@/components/Companion/OpenFolderButton';
import DeleteFilesModal from '@/components/Dialogs/DeleteFilesModal';
import Button from '@/components/Input/Button';
import Input from '@/components/Input/Input';
import ShokoPanel from '@/components/Panels/ShokoPanel';
import ShokoIcon from '@/components/ShokoIcon';
import { getFileNameColumn, staticColumns } from '@/components/Utilities/constants';
import FilesSummary from '@/components/Utilities/FilesSummary';
import ItemCount from '@/components/Utilities/ItemCount';
import MenuButton from '@/components/Utilities/Unrecognized/MenuButton';
import UtilitiesTable from '@/components/Utilities/UtilitiesTable';
import { useEpisodeAniDBQuery } from '@/core/react-query/episode/queries';
import {
  useDeleteFilesMutation,
  useRehashFileMutation,
  useRescanFileMutation,
} from '@/core/react-query/file/mutations';
import { useFileQuery, useFilesInfiniteQuery } from '@/core/react-query/file/queries';
import { useManagedFoldersQuery } from '@/core/react-query/managed-folder/queries';
import { invalidateQueries } from '@/core/react-query/queryClient';
import { useSeriesQuery } from '@/core/react-query/series/queries';
import { addFiles } from '@/core/slices/utilities/renamer';
import { useDispatch } from '@/core/store';
import toast from '@/core/toast';
import { copyToClipboard, isAnidbFileUri } from '@/core/util';
import getEd2kLink from '@/core/utilities/getEd2kLink';
import useFlattenListResult from '@/hooks/useFlattenListResult';
import useMediaInfo from '@/hooks/useMediaInfo';
import useNavigateVoid from '@/hooks/useNavigateVoid';
import useRowSelection from '@/hooks/useRowSelection';
import useTableSearchSortCriteria from '@/hooks/utilities/useTableSearchSortCriteria';

import type { UtilityHeaderType } from '@/components/Utilities/constants';
import type { FileType } from '@/core/types/api/file';
import type { Updater } from 'use-immer';

const Menu = (
  props: {
    selectedRows: FileType[];
    setSelectedRows: Updater<Record<number, boolean>>;
  },
) => {
  const {
    selectedRows,
    setSelectedRows,
  } = props;

  const dispatch = useDispatch();
  const navigate = useNavigateVoid();

  const [showConfirmModal, setShowConfirmModal] = useState(false);

  const { mutate: deleteFiles } = useDeleteFilesMutation();
  const { mutateAsync: rehashFile } = useRehashFileMutation();
  const { mutateAsync: rescanFile } = useRescanFileMutation();

  const showDeleteConfirmation = () => {
    setShowConfirmModal(true);
  };

  const cancelDelete = () => {
    setShowConfirmModal(false);
  };

  const removeFileFromSelection = (fileId: number) =>
    setSelectedRows((draftState) => {
      draftState[fileId] = false;
      return draftState;
    });

  const handleDelete = () => {
    deleteFiles(
      {
        fileIds: selectedRows.map(row => row.ID),
        removeFolder: true,
      },
      {
        onSuccess: () => toast.success(`${selectedRows.length} files deleted!`),
        onError: () => toast.error('Files could not be deleted!'),
      },
    );
    setSelectedRows([]);
  };

  const rehashFiles = () => {
    setSelectedRows([]);
    let failedFiles = 0;

    forEach(selectedRows, (file) => {
      rehashFile(file.ID).catch((error) => {
        failedFiles += 1;
        console.error(error);
      });
    });

    if (failedFiles) toast.error(`Rehash failed for ${failedFiles} files!`);
  };

  const rescanFiles = () => {
    setSelectedRows([]);
    let failedFiles = 0;
    forEach(selectedRows, (file) => {
      rescanFile(file.ID).catch((error) => {
        failedFiles += 1;
        console.error(error);
      });
    });

    if (failedFiles) toast.error(`Rescan failed for ${failedFiles} files!`);
  };

  const handleRename = () => {
    dispatch(addFiles(selectedRows));
    navigate('/webui/utilities/renamer');
  };

  const navigateToEditLink = () => {
    navigate('/webui/utilities/link-with-providers', { state: { selectedRows } });
  };

  return (
    <div className="box-border flex grow items-center rounded-lg border border-panel-border bg-panel-background-alt px-4 py-3">
      <div className={cx('grow gap-x-4', selectedRows.length === 0 ? 'flex' : 'hidden')}>
        <MenuButton
          onClick={() => {
            setSelectedRows([]);
            invalidateQueries(['files']);
          }}
          icon={mdiRefresh}
          name="Refresh"
        />
      </div>
      <div className={cx('grow gap-x-4', selectedRows.length !== 0 ? 'flex' : 'hidden')}>
        <MenuButton onClick={rescanFiles} icon={mdiDatabaseSearchOutline} name="Rescan" />
        <MenuButton onClick={rehashFiles} icon={mdiDatabaseSyncOutline} name="Rehash" />
        <MenuButton onClick={handleRename} icon={mdiFileDocumentEditOutline} name="Rename" />
        <MenuButton onClick={navigateToEditLink} icon={mdiCreation} name="Edit Link" />
        <MenuButton
          onClick={showDeleteConfirmation}
          icon={mdiMinusCircleOutline}
          name="Delete"
          highlightType="danger"
        />
        <MenuButton
          onClick={() => setSelectedRows([])}
          icon={mdiCloseCircleOutline}
          name="Cancel Selection"
          highlightType="primary"
        />
      </div>
      <DeleteFilesModal
        show={showConfirmModal}
        selectedFiles={selectedRows}
        removeFile={removeFileFromSelection}
        onClose={cancelDelete}
        onConfirm={handleDelete}
      />
    </div>
  );
};

const MediaInfoDetails = ({ file }: { file: FileType }) => {
  const mediaInfo = useMediaInfo(file);
  const ed2kHash = useMemo(() => getEd2kLink(file), [file]);

  const copyEd2kLink = (event: MouseEvent<HTMLDivElement>) => {
    event.stopPropagation();
    copyToClipboard(ed2kHash, 'ED2K Hash').catch(console.error);
  };

  return (
    <>
      <div className="flex flex-col gap-y-1">
        <div className="flex justify-between capitalize">
          <span className="font-semibold">Location</span>
        </div>
        <div className="flex min-w-0 items-center gap-x-2">
          <span className="break-all">{mediaInfo.Location ?? 'N/A'}</span>
          <OpenFolderButton path={mediaInfo.Location} />
        </div>
      </div>
      <div className="flex flex-col gap-y-1">
        <div className="flex justify-between capitalize">
          <span className="font-semibold">Size</span>
        </div>
        <span className="break-all">{prettyBytes(mediaInfo.Size, { binary: true }) ?? 'N/A'}</span>
      </div>
      <div className="flex flex-col gap-y-1">
        <div className="flex justify-between capitalize">
          <span className="font-semibold">Video</span>
        </div>
        <span className="break-all">
          {mediaInfo.VideoInfo.length !== 0 ? mediaInfo.VideoInfo.join(' | ') : 'N/A'}
        </span>
      </div>
      <div className="flex flex-col gap-y-1">
        <div className="flex justify-between capitalize">
          <span className="font-semibold">Audio</span>
        </div>
        <span className="break-all">
          {mediaInfo.AudioInfo.length !== 0 ? mediaInfo.AudioInfo.join(' | ') : 'N/A'}
        </span>
      </div>
      <div className="flex flex-col gap-y-1">
        <div className="flex justify-between capitalize">
          <span className="font-semibold">Subtitles</span>
        </div>
        <span className="break-all">
          {mediaInfo.SubtitleInfo || 'N/A'}
        </span>
      </div>
      <div className="flex flex-col gap-y-1">
        <div className="flex break-after-all justify-between capitalize">
          <span className="font-semibold">ED2K</span>
        </div>
        <div className="flex break-after-all justify-between">
          <span className="break-all">{mediaInfo.Hashes.ED2K ?? ''}</span>
          <div className="cursor-pointer text-panel-icon-action" onClick={copyEd2kLink}>
            <Icon path={mdiClipboardOutline} size={1} />
          </div>
        </div>
      </div>
      <div className="flex flex-col gap-y-1">
        <div className="flex justify-between capitalize">
          <span className="font-semibold">CRC</span>
        </div>
        <span className="break-all">{mediaInfo.Hashes.CRC32 ?? ''}</span>
      </div>
      <div className="flex flex-col gap-y-1">
        <div className="flex justify-between capitalize">
          <span className="font-semibold">SHA1</span>
        </div>
        <span className="break-all">{mediaInfo.Hashes.SHA1 ?? ''}</span>
      </div>
    </>
  );
};

const FileDetails = ({ fileId }: { fileId: number }) => {
  const { data: file, isPending: fileQueryIsPending } = useFileQuery(
    fileId,
    {
      include: ['XRefs', 'MediaInfo', 'ReleaseInfo', 'AbsolutePaths'],
    },
  );

  const seriesId = file?.SeriesIDs?.[0]?.SeriesID.ID ?? 0;
  const { data: seriesInfo, isFetching: seriesQueryIsPending } = useSeriesQuery(
    seriesId,
    {},
    !!seriesId,
  );

  const episodeId = file?.SeriesIDs?.[0]?.EpisodeIDs?.[0]?.ID ? file?.SeriesIDs?.[0]?.EpisodeIDs?.[0]?.AniDB : 0;
  const { data: episodeInfo, isFetching: episodeQueryIsPending } = useEpisodeAniDBQuery(
    episodeId,
    !!episodeId,
  );

  const isPending = useMemo(
    () => fileQueryIsPending || seriesQueryIsPending || episodeQueryIsPending,
    [
      fileQueryIsPending,
      seriesQueryIsPending,
      episodeQueryIsPending,
    ],
  );

  if (isPending) {
    return (
      <div className="flex grow items-center justify-center text-panel-text-primary">
        <Icon path={mdiLoading} size={3} spin />
      </div>
    );
  }

  if (!file) {
    return (
      <div className="text-panel-text-danger">
        Error fetching file data!
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-y-4">
      <div className="flex flex-col gap-y-1">
        <div className="flex justify-between">
          <span className="font-semibold">File Name</span>
          {isAnidbFileUri(file.Release?.ReleaseURI) && (
            <a href={file.Release.ReleaseURI} target="_blank" rel="noopener noreferrer">
              <div className="flex items-center gap-x-2 font-semibold text-panel-text-primary">
                <div className="metadata-link-icon AniDB" />
                AniDB File
                <Icon className="text-panel-icon-action" path={mdiOpenInNew} size={1} />
              </div>
            </a>
          )}
        </div>
        <span className="break-all">{file.Locations[0]?.RelativePath?.split(/[\\/]+/g).pop()}</span>
      </div>

      {seriesInfo && (
        <>
          <div className="flex flex-col gap-y-1">
            <div className="flex justify-between">
              <span className="font-semibold">Series Name</span>
              <Link to={`/webui/collection/series/${seriesId}`}>
                <div className="flex items-center gap-x-2 font-semibold text-panel-text-primary">
                  <ShokoIcon className="size-6" />
                  Shoko
                  <Icon className="text-panel-icon-action" path={mdiOpenInNew} size={1} />
                </div>
              </Link>
            </div>
            <span className="break-all">{seriesInfo.Name}</span>
          </div>
          <div className="flex flex-col gap-y-1">
            <div className="flex justify-between capitalize">
              <span className="font-semibold">Episode Name</span>
            </div>
            <span className={cx('break-all', !episodeInfo && 'text-panel-text-danger')}>
              {episodeInfo?.Title ?? '<missing data>'}
            </span>
          </div>
        </>
      )}

      <MediaInfoDetails file={file} />
    </div>
  );
};

const FileSearch = () => {
  const {
    debouncedSearch,
    search,
    setSearch,
    setSortCriteria,
    sortCriteria,
  } = useTableSearchSortCriteria('-CreatedAt');

  const filesQuery = useFilesInfiniteQuery({
    include: ['XRefs', 'ImportLimbo'],
    sortOrder: sortCriteria ? [sortCriteria] : undefined,
    pageSize: 50,
  }, debouncedSearch);
  const [files, fileCount] = useFlattenListResult<FileType>(filesQuery.data);
  const managedFoldersQuery = useManagedFoldersQuery();
  const columns: UtilityHeaderType<FileType>[] = [
    getFileNameColumn(managedFoldersQuery.data ?? []),
    // Assumes the filename column is the first entry of staticColumns; update if staticColumns is reordered
    ...staticColumns.slice(1),
  ];

  const {
    handleRowSelect,
    rowSelection,
    selectedRows,
    setRowSelection,
  } = useRowSelection(files);

  const [viewIndex, setViewIndex] = useState(0);

  const onNextView = () => {
    setViewIndex((prev) => {
      if (prev + 1 >= selectedRows.length) return 0;
      return prev + 1;
    });
  };

  const onPrevView = () => {
    setViewIndex((prev) => {
      if (prev - 1 < 0) return selectedRows.length - 1;
      return prev - 1;
    });
  };

  const fileSearchSelectedRows = useMemo(() => reverse(selectedRows), [selectedRows]);
  const selectedId = useMemo(() => fileSearchSelectedRows[viewIndex]?.ID, [fileSearchSelectedRows, viewIndex]);

  return (
    <>
      <title>File Search | Shoko</title>
      <div className="flex grow flex-col gap-y-6">
        <ShokoPanel title="File Search" options={<ItemCount count={fileCount} selected={selectedRows?.length} />}>
          <div className="flex items-center gap-x-3">
            <Input
              type="text"
              placeholder="Search..."
              startIcon={mdiMagnify}
              id="search"
              onChange={setSearch}
              value={search}
              inputClassName="px-4 py-3"
            />
            <Menu
              selectedRows={selectedRows}
              setSelectedRows={setRowSelection}
            />
          </div>
        </ShokoPanel>
        <div className="flex grow justify-between gap-x-6 overflow-y-auto contain-strict">
          <div className="flex w-full rounded-lg border border-panel-border bg-panel-background p-6 lg:max-w-[75%]">
            {filesQuery.isPending && (
              <div className="flex grow items-center justify-center text-panel-text-primary">
                <Icon path={mdiLoading} size={4} spin />
              </div>
            )}

            {!filesQuery.isPending && fileCount === 0 && (
              <div className="flex grow items-center justify-center font-semibold">No search results!</div>
            )}

            {filesQuery.isSuccess && fileCount > 0 && (
              <UtilitiesTable
                count={fileCount}
                fetchNextPage={filesQuery.fetchNextPage}
                handleRowSelect={handleRowSelect}
                columns={columns}
                isFetchingNextPage={filesQuery.isFetchingNextPage}
                rows={files}
                rowSelection={rowSelection}
                setRowSelection={setRowSelection}
                setSortCriteria={setSortCriteria}
                sortCriteria={sortCriteria}
              />
            )}
          </div>
          <div className="flex w-full flex-col lg:max-w-[25%]">
            {selectedRows?.length > 0 && (
              <div className="flex size-full flex-col overflow-x-hidden overflow-y-auto rounded-lg border border-panel-border bg-panel-background p-6">
                <div className="flex w-full grow flex-col gap-y-6 overflow-y-auto pr-4">
                  <FilesSummary title="Selected Summary" items={selectedRows} />
                  <div className="flex w-full text-xl font-semibold">
                    <div className="flex w-full justify-between">
                      <span className="grow">Selected File</span>
                      <div className={cx('flex', selectedRows.length <= 1 ? 'hidden' : '')}>
                        <Button buttonType="secondary" onClick={onPrevView}>
                          <Icon className="text-panel-icon-action" path={mdiChevronLeft} size={1} />
                        </Button>
                        <Button buttonType="secondary" onClick={onNextView}>
                          <Icon className="text-panel-icon-action" path={mdiChevronRight} size={1} />
                        </Button>
                      </div>
                    </div>
                  </div>
                  <FileDetails fileId={selectedId} />
                </div>
              </div>
            )}
            {!selectedRows?.length && (
              <div className="flex size-full flex-col rounded-lg border border-panel-border bg-panel-background p-6">
                <div className="flex grow items-center justify-center font-semibold">Select File To Populate</div>
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
};
export default FileSearch;
