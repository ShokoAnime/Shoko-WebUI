import { useQuery } from '@tanstack/react-query';

import { axios } from '@/core/axios';
import { transformUser, transformUsers } from '@/core/react-query/user/helpers';
import { useSelector } from '@/core/store';
import { INFINITE_STALE_TIME } from '@/core/util';

import type { ApiUserType, UserType } from '@/core/types/api/user';

export const useCurrentUserQuery = () => {
  const apikey = useSelector(state => state.apiSession.apikey);
  const normalizedUsername = useSelector(state => state.apiSession.username).trim().toLowerCase();

  return useQuery<ApiUserType, unknown, UserType>({
    queryKey: ['user', 'current', normalizedUsername],
    queryFn: () => axios.get('User/Current'),
    select: transformUser,
    staleTime: INFINITE_STALE_TIME,
    enabled: !!apikey,
  });
};

export const useUsersQuery = () =>
  useQuery<ApiUserType[], unknown, UserType[]>({
    queryKey: ['user'],
    queryFn: () => axios.get('User'),
    select: transformUsers,
  });
