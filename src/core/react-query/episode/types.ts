import type { ImageEntityValues } from '@/core/types/api/common';

export type UploadEpisodeImageRequestType = {
  file: File;
  imageType: ImageEntityValues;
  episodeId: number;
};

export type HideEpisodeRequestType = {
  episodeId: number;
  hidden: boolean;
};

export type WatchEpisodeRequestType = {
  episodeId?: number;
  watched: boolean;
};
