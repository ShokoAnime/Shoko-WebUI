import { useMutation } from '@tanstack/react-query';
import { forEach } from 'lodash';

import { axios } from '@/core/axios';
import { imageEntityLabels } from '@/core/react-query/image-management/helpers';
import queryClient, { invalidateQueries } from '@/core/react-query/queryClient';
import toast from '@/core/toast';

import type {
  HideEpisodeRequestType,
  UploadEpisodeImageRequestType,
  WatchEpisodeRequestType,
} from '@/core/react-query/episode/types';
import type { ListResultType } from '@/core/types/api';
import type { ImageEntityValues } from '@/core/types/api/common';
import type { EpisodeType } from '@/core/types/api/episode';
import type { FileType } from '@/core/types/api/file';
import type { RelocationPresetType } from '@/core/types/api/relocation';
import type { InfiniteData } from '@tanstack/react-query';

export const useHideEpisodeMutation = (seriesId?: number, nextUp = false) =>
  useMutation({
    mutationFn: ({ episodeId, hidden }: HideEpisodeRequestType) =>
      axios.post(
        `Episode/${episodeId}/SetHidden`,
        null,
        {
          params: {
            value: hidden,
            updateStats: true,
          },
        },
      ),
    onSuccess: () => {
      if (!seriesId) return;

      invalidateQueries(['series', seriesId, 'data']);

      if (nextUp) {
        invalidateQueries(['series', seriesId, 'next-up']);
        return;
      }

      invalidateQueries(['series', seriesId, 'episodes']);
    },
  });

export const useWatchEpisodeMutation = (seriesId: number, pageNumber?: number, nextUp = false) =>
  useMutation({
    mutationFn: ({ episodeId, watched }: WatchEpisodeRequestType) =>
      axios.post(`Episode/${episodeId}/Watched/${watched}`),
    onSuccess: async (_, { episodeId }) => {
      invalidateQueries(['series', seriesId, 'data']);

      if (nextUp) {
        invalidateQueries(['series', seriesId, 'next-up']);
        return;
      }

      if (!pageNumber) return;

      const newEpisodeData = await queryClient.fetchQuery<EpisodeType>({
        queryKey: ['episode', episodeId],
        queryFn: () => axios.get(`Episode/${episodeId}`),
      });

      queryClient.setQueriesData(
        {
          queryKey: ['series', seriesId, 'episodes'],
          type: 'active',
        },
        (data: InfiniteData<ListResultType<EpisodeType>>) => {
          const { pageParams, pages } = data;
          forEach(pages[pageNumber - 1].List, (episode) => {
            if (episode.IDs.ID === episodeId) {
              Object.assign(episode, newEpisodeData);
              return false;
            }
            return true;
          });
          return { pageParams, pages };
        },
      );
    },
  });

export const useUploadEpisodeImageMutation = () =>
  useMutation({
    mutationFn: async ({ episodeId, file, imageType }: UploadEpisodeImageRequestType) => {
      const formData = new FormData();
      formData.append('file', file);
      return axios.post(`Episode/${episodeId}/Images/${imageType}/Upload`, formData);
    },
    onSuccess: (_, { episodeId, imageType }) => {
      toast.success(`${imageEntityLabels[imageType]} uploaded successfully!`);
      invalidateQueries(['episode', episodeId, 'images']);
      invalidateQueries(['series']);
    },
    onError: (_, { imageType }) => toast.error(`Failed to upload ${imageEntityLabels[imageType].toLowerCase()}`),
  });

export const useSetEpisodePreferredImageMutation = (episodeId: number, imageType: ImageEntityValues) =>
  useMutation({
    mutationFn: (imageUid: string) => axios.put(`Episode/${episodeId}/Images/${imageType}/Default`, { ID: imageUid }),
    onSuccess: () => {
      toast.success(`Preferred ${imageEntityLabels[imageType]} has been set.`);
      invalidateQueries(['episode', episodeId, 'images']);
      invalidateQueries(['series']);
    },
    onError: () => toast.error(`Failed to set preferred ${imageEntityLabels[imageType]}.`),
  });

export const useUnsetEpisodePreferredImageMutation = (episodeId: number, imageType: ImageEntityValues) =>
  useMutation({
    mutationFn: () => axios.delete(`Episode/${episodeId}/Images/${imageType}/Default`),
    onSuccess: () => {
      toast.success(`Preferred ${imageEntityLabels[imageType]} has been unset.`);
      invalidateQueries(['episode', episodeId, 'images']);
      invalidateQueries(['series']);
    },
    onError: () => toast.error(`Failed to unset preferred ${imageEntityLabels[imageType]}.`),
  });

const fetchEpisodeFiles = async (episodeId: number) => {
  const result = await axios.get<unknown, ListResultType<FileType>>(`Episode/${episodeId}/File`, {
    params: { pageSize: 0 },
  });
  return result.List;
};

const notifyEpisodeFileAction = (count: number, successMessage: string) => {
  if (count === 0) {
    toast.info('No files found for this episode.');
    return;
  }
  toast.success(successMessage);
};

const useEpisodeFileActionMutation = (
  episodeId: number,
  action: 'Rehash' | 'Rescan',
  successMessage: string,
  invalidateFiles = false,
) =>
  useMutation({
    mutationFn: async () => {
      const files = await fetchEpisodeFiles(episodeId);
      await Promise.all(files.map(file => axios.post(`File/${file.ID}/${action}`)));
      return files.length;
    },
    onSuccess: (count) => {
      notifyEpisodeFileAction(count, successMessage);
      if (invalidateFiles && count > 0) invalidateQueries(['episode', 'files', episodeId]);
    },
  });

export const useRescanEpisodeFilesMutation = (episodeId: number) =>
  useEpisodeFileActionMutation(episodeId, 'Rescan', 'Episode files rescan queued!', true);

export const useRehashEpisodeFilesMutation = (episodeId: number) =>
  useEpisodeFileActionMutation(episodeId, 'Rehash', 'Episode files rehash queued!');

export const useRelocateEpisodeFilesMutation = (episodeId: number) =>
  useMutation({
    mutationFn: async (params: { allowRelocationInsideDestination?: boolean, move?: boolean, rename?: boolean }) => {
      const files = await fetchEpisodeFiles(episodeId);
      if (files.length === 0) return 'empty' as const;

      const presets = await axios.get<unknown, RelocationPresetType[]>('Relocation/Preset');
      const defaultPreset = presets.find(preset => preset.IsDefault);
      if (!defaultPreset) return 'no-preset' as const;

      await axios.post(
        `Relocation/Preset/${defaultPreset.ID}/Relocate`,
        files.map(file => file.ID),
        { params: { ...params, deleteEmptyDirectories: true } },
      );
      return 'relocated' as const;
    },
    onSuccess: (status) => {
      if (status === 'empty') {
        toast.info('No files found for this episode.');
        return;
      }
      if (status === 'no-preset') {
        toast.error('No default renamer preset configured!');
        return;
      }
      toast.success('Episode files renamed/moved!');
      invalidateQueries(['episode', 'files', episodeId]);
    },
  });

export const useDeleteEpisodeFilesMutation = (episodeId: number, seriesId?: number) =>
  useMutation({
    mutationFn: async ({ removeFiles }: { removeFiles: boolean }) => {
      const files = await fetchEpisodeFiles(episodeId);
      await Promise.all(
        files.map(file =>
          axios.delete(`File/${file.ID}`, {
            params: { removeFiles, removeFolder: removeFiles },
          })
        ),
      );
      return files.length;
    },
    onSuccess: (count) => {
      if (count === 0) return;
      invalidateQueries(['episode', 'files', episodeId]);
      if (!seriesId) return;
      invalidateQueries(['series', seriesId, 'episodes']);
      invalidateQueries(['series', seriesId, 'data']);
      invalidateQueries(['series', seriesId, 'next-up']);
    },
  });
