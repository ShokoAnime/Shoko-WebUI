import type { ImagesType } from '@/core/types/api/common';

export type TmdbEpisodeType = {
  ID: number;
  SeasonID: string;
  ShowID: number;
  Title: string;
  Overview: string;
  EpisodeNumber: number;
  SeasonNumber: number;
  AiredAt: string;
};

export type TmdbBaseItemType = {
  ID: number;
  Title: string;
  Overview: string;
  ReleasedAt: string;
};

export type TmdbMovieType = TmdbBaseItemType;

export type TmdbShowType = TmdbBaseItemType;

export type TmdbSeasonType = {
  ID: string;
  ShowID: number;
  AlternateOrderingID: string;
  Title: string;
  Overview: string;
  Images?: ImagesType;
  SeasonNumber: number;
  EpisodeCount: number;
  HiddenEpisodeCount: number;
  CreatedAt: string;
  LastUpdatedAt: string;
};
