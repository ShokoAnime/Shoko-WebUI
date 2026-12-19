import { useQuery } from '@tanstack/react-query';

import { axios } from '@/core/axios';

import type { PreferredTextRequestType } from '@/core/react-query/text-management/types';
import type { TextChoiceType } from '@/core/types/api/text-management';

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
    enabled,
  });
