import { useState } from 'react';

import { tabToImageTypeMap } from '@/components/Collection/constants';
import ModalImagesTab from '@/components/Collection/ModalImagesTab';
import {
  useSetPreferredImageXrefMutation,
  useUnsetPreferredImageXrefMutation,
} from '@/core/react-query/image-management/mutations';
import { useEntityImageCrossReferencesQuery } from '@/core/react-query/image-management/queries';

import type { ModalImageItem } from '@/components/Collection/ModalImagesTab';
import type { ImageTabType } from '@/core/types/api/image';

type Props = {
  onNestedModalChange?: (open: boolean) => void;
  seasonId: string;
};

const ImagesTab = ({ onNestedModalChange, seasonId }: Props) => {
  const [tabType, setTabType] = useState<ImageTabType>('Posters');
  const imageType = tabToImageTypeMap[tabType];

  const imagesQuery = useEntityImageCrossReferencesQuery({
    entitySource: 'TMDB',
    entityType: 'Season',
    entityId: seasonId,
    imageType,
  });
  const { isPending: isSettingPreferred, mutate: setPreferred } = useSetPreferredImageXrefMutation(
    'TMDB',
    'Season',
    seasonId,
  );
  const { isPending: isUnsettingPreferred, mutate: unsetPreferred } = useUnsetPreferredImageXrefMutation(
    'TMDB',
    'Season',
    seasonId,
  );

  const items: ModalImageItem[] | undefined = imagesQuery.data?.map(xref => ({
    deleteId: xref.ImageID,
    image: xref.Image,
    isPreferred: xref.IsPreferred,
    isUserUploaded: xref.Image?.Source === 'User',
    key: xref.ID,
  }));

  return (
    <ModalImagesTab
      entityLabel="Season"
      entitySource="TMDB"
      entityType="Season"
      id={seasonId}
      isError={imagesQuery.isError}
      isPending={imagesQuery.isPending}
      isPreferring={isSettingPreferred || isUnsettingPreferred}
      isSuccess={imagesQuery.isSuccess}
      items={items}
      onNestedModalChange={onNestedModalChange}
      onSetPreferred={(item, onSuccess) => setPreferred(Number(item.key), { onSuccess })}
      onTabChange={setTabType}
      onUnsetPreferred={(item, onSuccess) => unsetPreferred(Number(item.key), { onSuccess })}
      tabType={tabType}
      uploadType="entity"
    />
  );
};

export default ImagesTab;
