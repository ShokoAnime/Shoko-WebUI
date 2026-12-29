import { useMutation } from '@tanstack/react-query';

import { axios } from '@/core/axios';
import { imageEntityLabels } from '@/core/react-query/image-management/helpers';
import { invalidateQueries } from '@/core/react-query/queryClient';
import toast from '@/core/toast';

import type {
  CreateGroupRequestType,
  MoveSeriesGroupRequestType,
  PatchGroupRequestType,
  UploadGroupImageRequestType,
} from '@/core/react-query/group/types';
import type { ImageEntityValues } from '@/core/types/api/common';
import type { SeriesType } from '@/core/types/api/series';

// TODO: FIX INVALIDATIONS

/**
 * This file probably needs more work on query invalidation.
 * Currently, it's naive and only invalidates the current series query.
 * It should probably also invalidate the cache for:
 *  * Any series belonging to the "original" groups of a series.
 */
const defaultInvalidations = (seriesId: number) => {
  invalidateQueries(['series', seriesId, 'data']);
  invalidateQueries(['series', seriesId, 'group']);
  // TODO: Specifically fix this next invalidation to be less aggressive
  invalidateQueries(['filter', 'preview']);
};

// Also the server isn't sending SeriesUpdated events for the group changes

export const usePatchGroupMutation = () =>
  useMutation({
    mutationFn: ({ groupId, operations }: PatchGroupRequestType) => axios.patch(`Group/${groupId}`, operations),
    onSuccess: (_, { groupId, seriesId }) => {
      defaultInvalidations(seriesId);
      invalidateQueries(['group', groupId]);
      toast.success('Group updated!');
    },
  });

export const useCreateGroupMutation = () =>
  useMutation({
    mutationFn: ({ name, seriesId }: CreateGroupRequestType) =>
      axios.post(
        'Group',
        {
          PreferredSeriesID: seriesId,
          SeriesIDs: [seriesId],
          // Without a name the server names the group after the series.
          ...(name ? { Name: name, HasCustomName: true } : {}),
        },
      ),
    onSuccess: (_, { seriesId }) => {
      defaultInvalidations(seriesId);
      toast.success('Created new group!');
    },
  });

export const useMoveGroupMutation = () =>
  useMutation({
    mutationFn: ({ groupId, seriesId }: MoveSeriesGroupRequestType) =>
      axios.patch(`Series/${seriesId}/Move/${groupId}`),
    onSuccess: (_, { seriesId }) => {
      defaultInvalidations(seriesId);
      toast.success('Moved series into new group!');
    },
  });

const fetchGroupSeries = (groupId: number) =>
  axios.get<unknown, SeriesType[]>(`Group/${groupId}/Series`, {
    params: { recursive: true },
  });

const notifyGroupFileAction = (count: number, successMessage: string) => {
  if (count === 0) {
    toast.info('No series found in this group.');
    return;
  }
  toast.success(successMessage);
};

const useGroupFileActionMutation = (
  groupId: number,
  action: 'Rehash' | 'Relocate' | 'Rescan',
  successMessage: string,
) =>
  useMutation({
    mutationFn: async () => {
      const targetSeries = await fetchGroupSeries(groupId);
      await Promise.all(
        targetSeries.map(series => axios.post(`Series/${series.IDs.ID}/File/${action}`)),
      );
      return targetSeries.length;
    },
    onSuccess: count => notifyGroupFileAction(count, successMessage),
  });

export const useRescanGroupFilesMutation = (groupId: number) =>
  useGroupFileActionMutation(groupId, 'Rescan', 'Group files rescan queued!');

export const useRehashGroupFilesMutation = (groupId: number) =>
  useGroupFileActionMutation(groupId, 'Rehash', 'Group files rehash queued!');

export const useRelocateGroupFilesMutation = (groupId: number) =>
  useGroupFileActionMutation(groupId, 'Relocate', 'Group files renamed/moved!');

export const useDeleteGroupMutation = () =>
  useMutation({
    mutationFn: async ({
      completelyRemove = false,
      deleteFiles = false,
      groupId,
    }: {
      completelyRemove?: boolean;
      deleteFiles?: boolean;
      groupId: number;
    }) => {
      const targetSeries = await fetchGroupSeries(groupId);
      await Promise.all(
        targetSeries.map(series =>
          axios.delete(`Series/${series.IDs.ID}`, {
            params: { deleteFiles, completelyRemove },
          })
        ),
      );
      return targetSeries.length;
    },
    onSuccess: (_, { groupId }) => {
      invalidateQueries(['filter']);
      invalidateQueries(['groups']);
      invalidateQueries(['group', groupId]);
      invalidateQueries(['group-series', groupId]);
      invalidateQueries(['series', 'without-files']);
    },
  });

export const useUploadGroupImageMutation = () =>
  useMutation({
    mutationFn: async ({ file, groupId, imageType }: UploadGroupImageRequestType) => {
      const formData = new FormData();
      formData.append('file', file);
      return axios.post(`Group/${groupId}/Images/${imageType}/Upload`, formData);
    },
    onSuccess: (_, { groupId, imageType }) => {
      toast.success(`${imageEntityLabels[imageType]} uploaded successfully!`);
      invalidateQueries(['group', groupId]);
      invalidateQueries(['filter', 'preview']);
    },
    onError: (_, { imageType }) => toast.error(`Failed to upload ${imageEntityLabels[imageType].toLowerCase()}`),
  });

export const useSetGroupDefaultImageMutation = (groupId: number, imageType: ImageEntityValues = 'Primary') =>
  useMutation({
    mutationFn: (imageUID: string) => axios.put(`Group/${groupId}/Images/${imageType}/Default`, { ID: imageUID }),
    onSuccess: () => {
      toast.success(`Preferred ${imageEntityLabels[imageType]} has been set.`);
      invalidateQueries(['group', groupId]);
      invalidateQueries(['filter', 'preview']);
    },
    onError: () => toast.error(`Failed to set preferred ${imageEntityLabels[imageType]}.`),
  });

export const useUnsetGroupDefaultImageMutation = (groupId: number, imageType: ImageEntityValues = 'Primary') =>
  useMutation({
    mutationFn: () => axios.delete(`Group/${groupId}/Images/${imageType}/Default`),
    onSuccess: () => {
      toast.success(`Preferred ${imageEntityLabels[imageType]} has been unset.`);
      invalidateQueries(['group', groupId]);
      invalidateQueries(['filter', 'preview']);
    },
    onError: () => toast.error(`Failed to unset preferred ${imageEntityLabels[imageType]}.`),
  });
