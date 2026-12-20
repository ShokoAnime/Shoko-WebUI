import { useQuery } from '@tanstack/react-query';

import { axios } from '@/core/axios';
import { transformListResultSimplified } from '@/core/react-query/helpers';

import type { EntityImageCrossReferencesRequestType } from '@/core/react-query/image-management/types';
import type { ListResultType } from '@/core/types/api';
import type { ImageCrossReferenceType } from '@/core/types/api/image-management';

export const useEntityImageCrossReferencesQuery = (
  { entityId, entitySource, entityType, imageType, includeImage = true, isEnabled = true }:
    EntityImageCrossReferencesRequestType,
  enabled = true,
) =>
  useQuery<ListResultType<ImageCrossReferenceType>, unknown, ImageCrossReferenceType[]>({
    queryKey: [
      'image-management',
      'cross-references',
      entitySource,
      entityType,
      entityId,
      { imageType, includeImage, isEnabled },
    ],
    queryFn: () =>
      axios.get(`Image/Management/CrossReference/Entity/${entitySource}/${entityType}/${entityId}`, {
        params: { imageType, includeImage, isEnabled, pageSize: 0 },
      }),
    select: transformListResultSimplified,
    enabled: enabled && !!entityId,
  });
