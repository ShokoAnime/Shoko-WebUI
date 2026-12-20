import { useState } from 'react';
import cx from 'classnames';
import { map } from 'lodash';

import DescriptionTab from '@/components/Collection/Episode/EditEpisodeTabs/DescriptionTab';
import ImagesTab from '@/components/Collection/Episode/EditEpisodeTabs/ImagesTab';
import NameTab from '@/components/Collection/Episode/EditEpisodeTabs/NameTab';
import ModalPanel from '@/components/Panels/ModalPanel';

const tabs = {
  name: 'Name',
  description: 'Description',
  images: 'Images',
};

const renderTab = (activeTab: string, episodeId: number) => {
  switch (activeTab) {
    case 'description':
      return <DescriptionTab episodeId={episodeId} />;
    case 'images':
      return <ImagesTab episodeId={episodeId} />;
    case 'name':
    default:
      return <NameTab episodeId={episodeId} />;
  }
};

type Props = {
  episodeId: number;
  onClose: () => void;
  show: boolean;
};

const EditEpisodeModal = ({ episodeId, onClose, show }: Props) => {
  const [activeTab, setActiveTab] = useState<keyof typeof tabs>('name');

  const handleClose = () => {
    setActiveTab('name');
    onClose();
  };

  return (
    <ModalPanel
      show={show}
      onRequestClose={handleClose}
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
                onClick={() => setActiveTab(key)}
              >
                {value}
              </div>
            ))}
          </div>
        </div>
        <div className="border-r border-panel-border" />
        <div className="grow">
          {show && episodeId > 0 && renderTab(activeTab, episodeId)}
        </div>
      </div>
    </ModalPanel>
  );
};

export default EditEpisodeModal;
