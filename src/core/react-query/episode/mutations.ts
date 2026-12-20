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

export const useOverrideEpisodeTitleMutation = (episodeId: number, seriesId?: number, nextUp = false) =>
  useMutation({
    mutationFn: (Title: string) => axios.post(`Episode/${episodeId}/OverrideTitle`, { Title }),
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
