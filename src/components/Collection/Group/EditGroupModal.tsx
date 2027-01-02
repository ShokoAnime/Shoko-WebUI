import { useEffect, useState } from 'react';
import { useHotkeys } from 'react-hotkeys-hook';
import cx from 'classnames';
import { map } from 'lodash';

import DeleteActionsTab from '@/components/Collection/Group/EditGroupTabs/DeleteActionsTab';
import DescriptionTab from '@/components/Collection/Group/EditGroupTabs/DescriptionTab';
import FileActionsTab from '@/components/Collection/Group/EditGroupTabs/FileActionsTab';
import ImagesTab from '@/components/Collection/Group/EditGroupTabs/ImagesTab';
import NameTab from '@/components/Collection/Group/EditGroupTabs/NameTab';
import SeriesTab from '@/components/Collection/Group/EditGroupTabs/SeriesTab';
import ModalPanel from '@/components/Panels/ModalPanel';
import { setGroupId } from '@/core/slices/modals/editGroup';
import { useDispatch, useSelector } from '@/core/store';
import useToggleModalKeybinds from '@/hooks/useToggleModalKeybinds';

const tabs = {
  name: 'Name',
  description: 'Description',
  series: 'Series',
  images: 'Images',
  file_actions: 'File Actions',
  delete_actions: 'Delete Actions',
};

const renderTab = (
  activeTab: string,
  groupId: number,
  onNestedModalChange: (open: boolean) => void,
  onClose: () => void,
) => {
  if (groupId === -1) {
    return null;
  }

  switch (activeTab) {
    case 'description':
      return <DescriptionTab groupId={groupId} />;
    case 'series':
      return <SeriesTab groupId={groupId} />;
    case 'images':
      return <ImagesTab groupId={groupId} onNestedModalChange={onNestedModalChange} />;
    case 'file_actions':
      return <FileActionsTab groupId={groupId} />;
    case 'delete_actions':
      return <DeleteActionsTab groupId={groupId} onClose={onClose} onNestedModalChange={onNestedModalChange} />;
    case 'name':
    default:
      return <NameTab groupId={groupId} />;
  }
};

const EditGroupModal = () => {
  const dispatch = useDispatch();
  const groupId = useSelector(state => state.modals.editGroup.groupId);

  const [activeTab, setActiveTab] = useState<keyof typeof tabs>('name');
  const [hasNestedModal, setHasNestedModal] = useState(false);

  const show = groupId !== -1;
  const canClose = !hasNestedModal;

  const closeModal = () => {
    setActiveTab('name');
    setHasNestedModal(false);
    dispatch(setGroupId(-1));
  };

  const handleClose = () => {
    if (!show || !canClose) return;
    closeModal();
  };

  useEffect(() => () => {
    dispatch(setGroupId(-1));
  }, [dispatch]);

  useToggleModalKeybinds(show, 'modal');
  useToggleModalKeybinds(!show, 'primary');
  useHotkeys('escape', handleClose, {
    enabled: show && canClose,
    enableOnFormTags: true,
    scopes: ['modal', 'primary'],
  });

  return (
    <ModalPanel
      show={show}
      onRequestClose={canClose ? handleClose : undefined}
      header="Edit Group"
      size="lg"
      noPadding
      noGap
    >
      <div className="flex h-136 flex-row gap-x-6 p-6">
        <div className="flex shrink-0 gap-y-6 font-semibold">
          <div className="flex flex-col gap-y-1">
            {map(tabs, (value: string, key: keyof typeof tabs) => (
              <div
                className={cx(
                  activeTab === key
                    ? 'w-48 cursor-pointer rounded-lg bg-panel-menu-item-background p-3 text-center text-panel-menu-item-text'
                    : 'w-48 cursor-pointer rounded-lg p-3 text-center transition-colors hover:bg-panel-menu-item-background-hover',
                )}
                key={key}
                onClick={() => {
                  setHasNestedModal(false);
                  setActiveTab(key);
                }}
              >
                {value}
              </div>
            ))}
          </div>
        </div>
        <div className="border-r border-panel-border" />
        <div className="grow">
          {renderTab(activeTab, groupId, setHasNestedModal, closeModal)}
        </div>
      </div>
    </ModalPanel>
  );
};

export default EditGroupModal;
