import { useQuery } from '@tanstack/react-query';

import { axios } from '@/core/axios';
import { transformListResultSimplified } from '@/core/react-query/helpers';

import type { EntityTextsRequestType, PreferredTextRequestType } from '@/core/react-query/text-management/types';
import type { ListResultType } from '@/core/types/api';
import type { ManagedTextType, TextChoiceType } from '@/core/types/api/text-management';

export const usePreferredTextQuery = (
  { entityId, entitySource, entityType, kind }: PreferredTextRequestType,
  enabled = true,
) =>
  useQuery<TextChoiceType>({
    queryKey: ['text-management', 'preferred', entitySource, entityType, entityId, kind],
    queryFn: () =>
      axios.get(`Text/Management/Preferred/Entity/${entitySource}/${entityType}/${entityId}`, {
        params: { kind },
      }),
    enabled: enabled && entityId !== -1 && !!entityId,
  });

export const useEntityTextsQuery = (
  { entityId, entitySource, entityType, isEnabled, kind, page, pageSize, source, titleType }: EntityTextsRequestType,
  enabled = true,
) =>
  useQuery<ListResultType<ManagedTextType>, unknown, ManagedTextType[]>({
    queryKey: [
      'text-management',
      'entity',
      entitySource,
      entityType,
      entityId,
      { isEnabled, kind, page, pageSize, source, titleType },
    ],
    queryFn: () =>
      axios.get(`Text/Management/Entity/${entitySource}/${entityType}/${entityId}`, {
        params: { isEnabled, kind, page, pageSize, source, titleType },
      }),
    select: transformListResultSimplified,
    enabled: enabled && entityId !== -1 && !!entityId,
  });
