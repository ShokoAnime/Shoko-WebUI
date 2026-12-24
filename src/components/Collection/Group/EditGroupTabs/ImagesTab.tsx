import { useState } from 'react';

import { tabToImageTypeMap } from '@/components/Collection/constants';
import ModalImagesTab from '@/components/Collection/ModalImagesTab';
import { useSetGroupDefaultImageMutation, useUnsetGroupDefaultImageMutation } from '@/core/react-query/group/mutations';
import { useGroupImagesQuery } from '@/core/react-query/group/queries';

import type { ModalImageItem } from '@/components/Collection/ModalImagesTab';
import type { ImageTabType } from '@/core/types/api/image';

type Props = {
  groupId: number;
  onNestedModalChange?: (open: boolean) => void;
};

const ImagesTab = ({ groupId, onNestedModalChange }: Props) => {
  const [tabType, setTabType] = useState<ImageTabType>('Posters');
  const imageType = tabToImageTypeMap[tabType];

  const imagesQuery = useGroupImagesQuery(groupId, imageType);
  const { isPending: isSettingPreferred, mutate: setPreferred } = useSetGroupDefaultImageMutation(groupId, imageType);
  const { isPending: isUnsettingPreferred, mutate: unsetPreferred } = useUnsetGroupDefaultImageMutation(
    groupId,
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
      entityLabel="Group"
      id={groupId}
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
      uploadType="group"
    />
  );
};

export default ImagesTab;
