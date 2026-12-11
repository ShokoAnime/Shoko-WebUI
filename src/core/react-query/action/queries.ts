import { useQuery } from '@tanstack/react-query';

import { axios } from '@/core/axios';

import type { ActionInfoType } from '@/core/types/api/action';

export const useActionsQuery = () =>
  useQuery<ActionInfoType[]>({
    queryFn: () => axios.get('Action'),
    queryKey: ['action', 'list'],
  });
