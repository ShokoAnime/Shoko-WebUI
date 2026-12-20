import type { DataSourceValues, ImageEntityValues } from '@/core/types/api/common';
import type { TextEntityTypeValues } from '@/core/types/api/text-management';

export type ImageSlimType = {
  UID: string;
  PrimaryUID: string;
  LinkedUIDs?: string[];
  Source: DataSourceValues;
  ResourceID: string;
  ContentType: string;
  Available: boolean;
  RemoteURL?: string;
  Disabled: boolean;
  LanguageCode: string | null;
  CountryCode: string | null;
  Width: number | null;
  Height: number | null;
};

export type ImageCrossReferenceType = {
  ID: number;
  ImageID: string;
  PrimaryImageID: string;
  ImageType: ImageEntityValues;
  ImageSource: DataSourceValues;
  EntityID: string;
  EntityType: TextEntityTypeValues;
  EntitySource: DataSourceValues;
  EntitySeasonNumber: number | null;
  EntityEpisodeNumber: number | null;
  EntityReleasedAt: string | null;
  Ordering: number;
  IsEnabled: boolean;
  IsDesired: boolean;
  IsPreferred: boolean;
  Source: DataSourceValues;
  CreatedAt: string;
  LastUpdatedAt: string;
  Image?: ImageSlimType;
};
