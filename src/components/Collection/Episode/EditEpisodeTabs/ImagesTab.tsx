import { useState } from 'react';

import { tabToImageTypeMap } from '@/components/Collection/constants';
import ModalImagesTab from '@/components/Collection/ModalImagesTab';
import {
  useSetEpisodePreferredImageMutation,
  useUnsetEpisodePreferredImageMutation,
} from '@/core/react-query/episode/mutations';
import { useEpisodeImagesQuery } from '@/core/react-query/episode/queries';

import type { ModalImageItem } from '@/components/Collection/ModalImagesTab';
import type { ImageTabType } from '@/core/types/api/image';

type Props = {
  episodeId: number;
  onNestedModalChange?: (open: boolean) => void;
};

const ImagesTab = ({ episodeId, onNestedModalChange }: Props) => {
  const [tabType, setTabType] = useState<ImageTabType>('Backdrops');
  const imageType = tabToImageTypeMap[tabType];

  const imagesQuery = useEpisodeImagesQuery(episodeId, imageType);
  const { isPending: isSettingPreferred, mutate: setPreferred } = useSetEpisodePreferredImageMutation(
    episodeId,
    imageType,
  );
  const { isPending: isUnsettingPreferred, mutate: unsetPreferred } = useUnsetEpisodePreferredImageMutation(
    episodeId,
    imageType,
  );

  const items: ModalImageItem[] | undefined = imagesQuery.data?.map(image => ({
    deleteId: image.UID,
    image,
    isPreferred: image.Preferred,
    isUserUploaded: image.Source === 'User',
    key: image.UID,
  }));

  return (
    <ModalImagesTab
      entityLabel="Episode"
      id={episodeId}
      isError={imagesQuery.isError}
      isPending={imagesQuery.isPending}
      isPreferring={isSettingPreferred || isUnsettingPreferred}
      isSuccess={imagesQuery.isSuccess}
      items={items}
      onNestedModalChange={onNestedModalChange}
      onSetPreferred={(item, onSuccess) => setPreferred(String(item.key), { onSuccess })}
      onTabChange={setTabType}
      onUnsetPreferred={(_, onSuccess) => unsetPreferred(undefined, { onSuccess })}
      tabType={tabType}
      uploadType="episode"
    />
  );
};

export default ImagesTab;
