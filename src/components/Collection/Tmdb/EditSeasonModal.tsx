import { useState } from 'react';
import cx from 'classnames';
import { map } from 'lodash';

import TextDescriptionTab from '@/components/Collection/TextDescriptionTab';
import TextNameTab from '@/components/Collection/TextNameTab';
import ImagesTab from '@/components/Collection/Tmdb/EditSeasonTabs/ImagesTab';
import ModalPanel from '@/components/Panels/ModalPanel';

const tabs = {
  name: 'Name',
  description: 'Description',
  images: 'Images',
};

const renderTab = (activeTab: string, seasonId: string) => {
  switch (activeTab) {
    case 'description':
      return (
        <TextDescriptionTab
          entityId={seasonId}
          entityLabel="Season"
          entitySource="TMDB"
          entityType="Season"
          resetTooltip="Restore automatic description from TMDB"
        />
      );
    case 'images':
      return <ImagesTab seasonId={seasonId} />;
    case 'name':
    default:
      return (
        <TextNameTab
          entityId={seasonId}
          entityLabel="Season"
          entitySource="TMDB"
          entityType="Season"
        />
      );
  }
};

type Props = {
  onClose: () => void;
  seasonId: string | null;
};

const EditSeasonModal = ({ onClose, seasonId }: Props) => {
  const [activeTab, setActiveTab] = useState<keyof typeof tabs>('name');

  const handleClose = () => {
    setActiveTab('name');
    onClose();
  };

  return (
    <ModalPanel
      show={seasonId !== null}
      onRequestClose={handleClose}
      header="Edit Season"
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
          {seasonId && renderTab(activeTab, seasonId)}
        </div>
      </div>
    </ModalPanel>
  );
};

export default EditSeasonModal;
