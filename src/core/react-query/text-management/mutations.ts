import { useMutation } from '@tanstack/react-query';

import { axios } from '@/core/axios';
import { invalidateQueries } from '@/core/react-query/queryClient';
import toast from '@/core/toast';

import type {
  ResetPreferredOverviewRequestType,
  ResetPreferredTitleRequestType,
  ResetSortTitleRequestType,
  SavePreferredOverviewRequestType,
  SavePreferredTitleRequestType,
  SaveSortTitleRequestType,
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
  } else if (entitySource === 'Shoko' && entityType === 'Episode') {
    invalidateQueries(['episode', Number(entityId)]);
    invalidateQueries(['series']);
  } else if (entitySource === 'TMDB' && entityType === 'Season') {
    invalidateQueries(['series']);
  }
};

const invalidateTitleQueries = (
  entitySource: DataSourceValues,
  entityType: TextEntityTypeValues,
  entityId: number | string,
) => {
  invalidateQueries(['text-management', 'preferred', entitySource, entityType, entityId, 'Title']);
  invalidateQueries(['text-management', 'entity', entitySource, entityType, entityId]);
  if (entitySource === 'Shoko' && entityType === 'Episode') {
    invalidateQueries(['episode', Number(entityId)]);
    invalidateQueries(['series']);
  } else if (entitySource === 'TMDB' && entityType === 'Season') {
    invalidateQueries(['series']);
  }
};

export const useSavePreferredTitleMutation = (
  entitySource: DataSourceValues,
  entityType: TextEntityTypeValues,
  entityId: number | string,
) =>
  useMutation({
    mutationFn: ({ existingUserTextId, value }: SavePreferredTitleRequestType) => {
      if (existingUserTextId !== undefined) {
        return axios.patch<unknown, ManagedTextType>(`Text/Management/Title/${existingUserTextId}`, {
          Preference: 'Overall',
          Value: value,
        });
      }
      return axios.put<unknown, ManagedTextType>(
        `Text/Management/Preferred/Entity/${entitySource}/${entityType}/${entityId}`,
        {
          Kind: 'Title',
          Value: value,
        },
      );
    },
    onSuccess: () => {
      invalidateTitleQueries(entitySource, entityType, entityId);
      toast.success('Name updated successfully!');
    },
    onError: () => toast.error('Name could not be updated!'),
  });

export const useResetPreferredTitleMutation = (
  entitySource: DataSourceValues,
  entityType: TextEntityTypeValues,
  entityId: number | string,
) =>
  useMutation({
    mutationFn: async ({ userTextId }: ResetPreferredTitleRequestType) => {
      if (userTextId !== undefined) {
        await axios.delete(`Text/Management/Title/${userTextId}`);
      }
      return axios.delete<unknown, number>(
        `Text/Management/Preferred/Entity/${entitySource}/${entityType}/${entityId}`,
        { params: { kind: 'Title' } },
      );
    },
    onSuccess: () => {
      invalidateTitleQueries(entitySource, entityType, entityId);
      toast.success('Name reset to default!');
    },
    onError: () => toast.error('Name could not be reset!'),
  });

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

const invalidateSortTitleQueries = (
  entitySource: DataSourceValues,
  entityType: TextEntityTypeValues,
  entityId: number | string,
) => {
  invalidateQueries(['text-management', 'entity', entitySource, entityType, entityId]);
  invalidateQueries(['filter', 'preview']);
  if (entitySource === 'Shoko' && entityType === 'Series') {
    invalidateQueries(['series', Number(entityId), 'data']);
    invalidateQueries(['group-series']);
  } else if (entitySource === 'Shoko' && entityType === 'Collection') {
    invalidateQueries(['group', Number(entityId)]);
    invalidateQueries(['groups']);
  }
};

export const useSaveSortTitleMutation = (
  entitySource: DataSourceValues,
  entityType: TextEntityTypeValues,
  entityId: number | string,
) =>
  useMutation({
    mutationFn: ({ existingUserTextId, value }: SaveSortTitleRequestType) => {
      if (existingUserTextId !== undefined) {
        return axios.patch<unknown, ManagedTextType>(`Text/Management/Title/${existingUserTextId}`, {
          IsEnabled: true,
          Preference: 'Overall',
          Value: value,
        });
      }
      return axios.post<unknown, ManagedTextType>(
        `Text/Management/Entity/${entitySource}/${entityType}/${entityId}`,
        {
          IsEnabled: true,
          Kind: 'Title',
          LanguageCode: 'unk',
          Preference: 'Overall',
          TitleType: 'Sort',
          Value: value,
        },
      );
    },
    onSuccess: () => {
      invalidateSortTitleQueries(entitySource, entityType, entityId);
      toast.success('Sort name updated successfully!');
    },
    onError: () => toast.error('Sort name could not be updated!'),
  });

export const useResetSortTitleMutation = (
  entitySource: DataSourceValues,
  entityType: TextEntityTypeValues,
  entityId: number | string,
) =>
  useMutation({
    mutationFn: ({ userTextId }: ResetSortTitleRequestType) => axios.delete(`Text/Management/Title/${userTextId}`),
    onSuccess: () => {
      invalidateSortTitleQueries(entitySource, entityType, entityId);
      toast.success('Sort name reset to default!');
    },
    onError: () => toast.error('Sort name could not be reset!'),
  });
