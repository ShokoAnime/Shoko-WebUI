import { useState } from 'react';
import { useHotkeys } from 'react-hotkeys-hook';
import cx from 'classnames';
import { map } from 'lodash';

import DeleteActionsTab from '@/components/Collection/Episode/EditEpisodeTabs/DeleteActionsTab';
import FileActionsTab from '@/components/Collection/Episode/EditEpisodeTabs/FileActionsTab';
import ImagesTab from '@/components/Collection/Episode/EditEpisodeTabs/ImagesTab';
import TextDescriptionTab from '@/components/Collection/TextDescriptionTab';
import TextNameTab from '@/components/Collection/TextNameTab';
import ModalPanel from '@/components/Panels/ModalPanel';
import useToggleModalKeybinds from '@/hooks/useToggleModalKeybinds';

const tabs = {
  name: 'Name',
  description: 'Description',
  images: 'Images',
  file_actions: 'File Actions',
  delete_actions: 'Delete Actions',
};

const renderTab = (
  activeTab: string,
  episodeId: number,
  onNestedModalChange: (open: boolean) => void,
  onClose: () => void,
  seriesId?: number,
) => {
  switch (activeTab) {
    case 'description':
      return (
        <TextDescriptionTab
          entityId={episodeId}
          entityLabel="Episode"
          entitySource="Shoko"
          entityType="Episode"
          resetTooltip="Restore automatic description from linked metadata sources"
        />
      );
    case 'images':
      return <ImagesTab episodeId={episodeId} onNestedModalChange={onNestedModalChange} />;
    case 'file_actions':
      return <FileActionsTab episodeId={episodeId} />;
    case 'delete_actions':
      return (
        <DeleteActionsTab
          episodeId={episodeId}
          onClose={onClose}
          onNestedModalChange={onNestedModalChange}
          seriesId={seriesId}
        />
      );
    case 'name':
    default:
      return (
        <TextNameTab
          entityId={episodeId}
          entityLabel="Episode"
          entitySource="Shoko"
          entityType="Episode"
        />
      );
  }
};

type Props = {
  episodeId: number;
  onClose: () => void;
  seriesId?: number;
  show: boolean;
};

const EditEpisodeModal = ({ episodeId, onClose, seriesId, show }: Props) => {
  const [activeTab, setActiveTab] = useState<keyof typeof tabs>('name');
  const [hasNestedModal, setHasNestedModal] = useState(false);
  const canClose = !hasNestedModal;

  const closeModal = () => {
    setActiveTab('name');
    setHasNestedModal(false);
    onClose();
  };

  const handleClose = () => {
    if (!canClose) return;
    closeModal();
  };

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
      header="Edit Episode"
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
          {show && episodeId > 0 && renderTab(activeTab, episodeId, setHasNestedModal, closeModal, seriesId)}
        </div>
      </div>
    </ModalPanel>
  );
};

export default EditEpisodeModal;
