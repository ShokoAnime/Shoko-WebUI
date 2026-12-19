import { useMutation } from '@tanstack/react-query';

import { axios } from '@/core/axios';
import { invalidateQueries } from '@/core/react-query/queryClient';
import { downloadBlob } from '@/core/util';

import type {
  StartSeasonImportSummaryType,
  StartSeasonType,
  StartSeasonValueType,
} from '@/core/types/api/airing-season';

// An override moves an anime between seasons, so the season lists and counts are read again, with the overrides.
const refetchSeasons = () => {
  ['season', 'seasons-by-year', 'start-season', 'start-season-overrides'].forEach(key =>
    invalidateQueries(['airing-schedule', key])
  );
};

/** Sets an anime's start season through `PUT Series/AniDB/{anidbID}/StartSeason`. Admin only. */
export const useSetStartSeasonMutation = () =>
  useMutation({
    mutationFn: ({ anidbId, value }: { anidbId: number, value: StartSeasonValueType }) =>
      axios.put<unknown, StartSeasonType>(`Series/AniDB/${anidbId}/StartSeason`, value),
    onSuccess: refetchSeasons,
  });

/** Clears an anime's start season override through `DELETE Series/AniDB/{anidbID}/StartSeason`. Admin only. */
export const useResetStartSeasonMutation = () =>
  useMutation({
    mutationFn: (anidbId: number) => axios.delete(`Series/AniDB/${anidbId}/StartSeason`),
    onSuccess: refetchSeasons,
  });

/** Downloads the overrides from `GET Series/AniDB/StartSeason/Overrides.csv`. */
export const useExportStartSeasonOverridesMutation = () =>
  useMutation({
    mutationFn: () => axios.get<Blob, Blob>('Series/AniDB/StartSeason/Overrides.csv', { responseType: 'blob' }),
    // The shared axios instance hands back the body only, so the file is named here.
    onSuccess: blob => downloadBlob(blob, 'start_season_overrides.csv'),
  });

/** Imports overrides from a CSV file through `POST Series/AniDB/StartSeason/Overrides.csv`. Admin only. */
export const useImportStartSeasonOverridesMutation = () =>
  useMutation({
    mutationFn: (file: File) => {
      const formData = new FormData();
      formData.append('file', file);
      return axios.post<unknown, StartSeasonImportSummaryType>('Series/AniDB/StartSeason/Overrides.csv', formData);
    },
    onSuccess: refetchSeasons,
  });
