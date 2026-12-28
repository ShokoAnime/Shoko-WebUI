import { Fragment } from 'react';
import { mdiDatabaseEditOutline, mdiDatabaseSearchOutline } from '@mdi/js';
import Icon from '@mdi/react';
import cx from 'classnames';
import prettyBytes from 'pretty-bytes';

import OpenFolderButton from '@/components/Companion/OpenFolderButton';
import Button from '@/components/Input/Button';
import SettingsDivider from '@/components/Settings/SettingsDivider';
import { useRescanManagedFolderMutation } from '@/core/react-query/managed-folder/mutations';
import { setEdit } from '@/core/slices/modals/managedFolder';
import { useDispatch } from '@/core/store';
import toast from '@/core/toast';
import { formatThousand } from '@/core/util';

import type { ManagedFolderType } from '@/core/types/api/managed-folder';

export type ManagedFolderProps = {
  className?: string;
  folder: ManagedFolderType;
  index?: number;
};

const ManagedFolder = (props: ManagedFolderProps) => {
  const { className, folder, index = 0 } = props;
  const dispatch = useDispatch();
  const { mutate: rescanManagedFolder } = useRescanManagedFolderMutation();

  let flags = '';

  if (folder.DropFolderType === 'Both') flags = 'Source, Destination';
  else if (folder.DropFolderType !== 'None') flags = folder.DropFolderType ?? '';

  if (folder.WatchForNewFiles) flags += flags ? ', Watch' : 'Watch';

  const handleRescan = () => {
    rescanManagedFolder(folder.ID, {
      onSuccess: () =>
        toast.success(
          'Scan Managed Folder Success',
          `Managed Folder ${folder.Name} queued for scanning.`,
        ),
    });
  };

  return (
    <Fragment key={folder.ID}>
      {index !== 0 && <SettingsDivider />}

      <div className={cx('flex flex-col', className)}>
        <div className="mb-3 flex items-center justify-between">
          <span className="font-semibold">{folder.Name}</span>
          <div className="flex gap-2">
            <Button onClick={handleRescan} tooltip="Rescan Folder">
              <Icon
                className="text-panel-icon-action"
                path={mdiDatabaseSearchOutline}
                size={1}
                horizontal
                vertical
                rotate={180}
              />
            </Button>
            <Button onClick={() => dispatch(setEdit(folder.ID))} tooltip="Edit Folder">
              <Icon
                className="text-panel-icon-action"
                path={mdiDatabaseEditOutline}
                size={1}
                horizontal
                vertical
                rotate={180}
              />
            </Button>
          </div>
        </div>
        <div className="mb-1 flex">
          <div className="grow">Location</div>
          <div className="flex min-w-0 items-center gap-x-1 pl-2">
            <div title={folder.Path} className="line-clamp-1">{folder.Path}</div>
            <OpenFolderButton path={folder.Path} />
          </div>
        </div>
        <div className="mb-1 flex">
          <div className="grow">Type</div>
          <div>{flags !== '' ? flags : 'None'}</div>
        </div>
        <div className="flex">
          <div className="grow">Size</div>
          <div>
            {prettyBytes(folder.FileSize ?? 0, { binary: true })}
            &nbsp;(
            {formatThousand(folder.Size ?? 0)}
            &nbsp;Series)
          </div>
        </div>
      </div>
    </Fragment>
  );
};

export default ManagedFolder;
