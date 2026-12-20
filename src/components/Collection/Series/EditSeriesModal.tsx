import { useEffect, useState } from 'react';
import { useHotkeys } from 'react-hotkeys-hook';
import { useIsMutating } from '@tanstack/react-query';
import cx from 'classnames';
import { map } from 'lodash';

import DeleteActionsTab from '@/components/Collection/Series/EditSeriesTabs/DeleteActionsTab';
import FileActionsTab from '@/components/Collection/Series/EditSeriesTabs/FileActionsTab';
import GroupTab from '@/components/Collection/Series/EditSeriesTabs/GroupTab';
import NameTab from '@/components/Collection/Series/EditSeriesTabs/NameTab';
import UpdateActionsTab from '@/components/Collection/Series/EditSeriesTabs/UpdateActionsTab';
import TextDescriptionTab from '@/components/Collection/TextDescriptionTab';
import ModalPanel from '@/components/Panels/ModalPanel';
import { setSeriesId } from '@/core/slices/modals/editSeries';
import { useDispatch, useSelector } from '@/core/store';
import useToggleModalKeybinds from '@/hooks/useToggleModalKeybinds';

// TODO: Add tabs after implementing back-end endpoint for PersonalStats
// import PersonalStats from '@/components/Collection/Series/EditSeriesTabs/PersonalStats';

const tabs = {
  name: 'Name',
  description: 'Description',
  group: 'Group',
  update_actions: 'Update Actions',
  file_actions: 'File Actions',
  delete_actions: 'Delete Actions',
  // stats: 'Personal Stats',
};

const renderTab = (
  activeTab: string,
  seriesId = -1,
  onNestedModalChange?: (open: boolean) => void,
) => {
  if (seriesId === -1) return null;
  switch (activeTab) {
    case 'name':
      return <NameTab seriesId={seriesId} />;
    case 'description':
      return (
        <TextDescriptionTab
          entityId={seriesId}
          entityLabel="Series"
          entitySource="Shoko"
          entityType="Series"
          resetTooltip="Restore automatic description from linked metadata sources"
          rows={8}
        />
      );
    case 'file_actions':
      return <FileActionsTab seriesId={seriesId} />;
    case 'delete_actions':
      return <DeleteActionsTab seriesId={seriesId} onNestedModalChange={onNestedModalChange} />;
    case 'group':
      return <GroupTab seriesId={seriesId} />;
    // case 'stats':
    //   return <PersonalStats />;
    case 'update_actions':
    default:
      return <UpdateActionsTab seriesId={seriesId} />;
  }
};

const EditSeriesModal = () => {
  const dispatch = useDispatch();
  const seriesId = useSelector(state => state.modals.editSeries.seriesId);

  const [activeTab, setActiveTab] = useState('name');
  const [hasNestedModal, setHasNestedModal] = useState(false);

  const show = seriesId !== -1;
  const isMutating = useIsMutating() > 0;
  const canClose = !isMutating && !hasNestedModal;

  const handleClose = () => {
    if (!show || !canClose) return;
    setHasNestedModal(false);
    dispatch(setSeriesId(-1));
  };

  useEffect(() => () => {
    dispatch(setSeriesId(-1));
  }, [dispatch]);

  useToggleModalKeybinds(show, 'modal');
  useToggleModalKeybinds(!show, 'primary');
  useHotkeys('escape', handleClose, { enabled: show && canClose, enableOnFormTags: true });

  return (
    <ModalPanel
      show={show}
      onRequestClose={canClose ? handleClose : undefined}
      header="Edit Series"
      size="md"
      noPadding
      noGap
    >
      <div className="flex h-120 flex-row gap-x-6 p-6">
        <div className="flex shrink-0 gap-y-6 font-semibold">
          <div className="flex flex-col gap-y-1">
            {map(tabs, (value, key) => (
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
          {renderTab(activeTab, seriesId, setHasNestedModal)}
        </div>
      </div>
    </ModalPanel>
  );
};

export default EditSeriesModal;
