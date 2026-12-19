import { useQueries, useQuery } from '@tanstack/react-query';

import { axios } from '@/core/axios';
import { transformListResultSimplified } from '@/core/react-query/helpers';

import type { FileRequestType } from '@/core/react-query/types';
import type { ListResultType } from '@/core/types/api';
import type { AniDBEpisodeType } from '@/core/types/api/episode';
import type { FileType } from '@/core/types/api/file';

export const useEpisodeFilesQuery = (
  episodeId: number,
  params: FileRequestType,
  enabled = true,
) =>
  useQuery<ListResultType<FileType>, unknown, FileType[]>({
    queryKey: ['episode', 'files', episodeId, params],
    queryFn: () => axios.get(`Episode/${episodeId}/File`, { params }),
    select: transformListResultSimplified,
    enabled,
  });

export const useEpisodeAniDBQuery = (episodeId: number, enabled = true, noStale = false) =>
  useQuery<AniDBEpisodeType>({
    queryKey: ['episode', 'anidb', episodeId],
    queryFn: () => axios.get(`Episode/AniDB/${episodeId}`),
    enabled,
    staleTime: noStale ? Infinity : 1000,
  });

export const useEpisodeAniDBQueries = (episodeIds: number[]) =>
  useQueries({
    queries: episodeIds.map(episodeId => ({
      queryKey: ['episode', 'anidb', episodeId],
      queryFn: () => axios.get<unknown, AniDBEpisodeType>(`Episode/AniDB/${episodeId}`),
      staleTime: Infinity,
    })),
  });
