import { useMutation } from '@tanstack/react-query';

import { axios } from '@/core/axios';
import { invalidateQueries } from '@/core/react-query/queryClient';
import toast from '@/core/toast';

import type {
  ResetPreferredOverviewRequestType,
  SavePreferredOverviewRequestType,
} from '@/core/react-query/text-management/types';
import type { DataSourceValues } from '@/core/types/api/common';
import type { ManagedTextType, TextEntityTypeValues } from '@/core/types/api/text-management';

const invalidateOverviewQueries = (
  entitySource: DataSourceValues,
  entityType: TextEntityTypeValues,
  entityId: number | string,
) => {
  invalidateQueries(['text-management', 'preferred', entitySource, entityType, entityId, 'Overview']);
  if (entitySource === 'Shoko' && entityType === 'Series') {
    invalidateQueries(['series', Number(entityId), 'data']);
  }
};

export const useSavePreferredOverviewMutation = (
  entitySource: DataSourceValues,
  entityType: TextEntityTypeValues,
  entityId: number | string,
) =>
  useMutation({
    mutationFn: ({ existingUserTextId, value }: SavePreferredOverviewRequestType) => {
      if (existingUserTextId !== undefined) {
        return axios.patch<unknown, ManagedTextType>(`Text/Management/Overview/${existingUserTextId}`, {
          Preference: 'Overall',
          Value: value,
        });
      }
      return axios.put<unknown, ManagedTextType>(
        `Text/Management/Preferred/Entity/${entitySource}/${entityType}/${entityId}`,
        {
          Kind: 'Overview',
          Value: value,
        },
      );
    },
    onSuccess: () => {
      invalidateOverviewQueries(entitySource, entityType, entityId);
      toast.success('Description updated successfully!');
    },
    onError: () => toast.error('Description could not be updated!'),
  });

export const useResetPreferredOverviewMutation = (
  entitySource: DataSourceValues,
  entityType: TextEntityTypeValues,
  entityId: number | string,
) =>
  useMutation({
    mutationFn: async ({ userTextId }: ResetPreferredOverviewRequestType) => {
      if (userTextId !== undefined) {
        await axios.delete(`Text/Management/Overview/${userTextId}`);
      }
      return axios.delete<unknown, number>(
        `Text/Management/Preferred/Entity/${entitySource}/${entityType}/${entityId}`,
        { params: { kind: 'Overview' } },
      );
    },
    onSuccess: () => {
      invalidateOverviewQueries(entitySource, entityType, entityId);
      toast.success('Description reset to default!');
    },
    onError: () => toast.error('Description could not be reset!'),
  });
