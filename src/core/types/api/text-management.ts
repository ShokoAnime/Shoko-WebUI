import type { DataSourceValues } from '@/core/types/api/common';

export type TextKindValues = 'Title' | 'Overview';

export type TextPreferenceValues = 'None' | 'Language' | 'Overall';

export type TextChoiceStepValues =
  | 'None'
  | 'OverallPreference'
  | 'LanguagePreference'
  | 'LanguageOrder'
  | 'GenericTitle'
  | 'Default'
  | 'Synthesized'
  | 'FirstSeasonFallback'
  | 'ShowFallback'
  | 'NoteFallback';

export type TextEntityTypeValues = 'Collection' | 'Series' | 'Season' | 'Episode' | 'Movie';

export type ManagedTextType = {
  ID: number | null;
  Kind: TextKindValues;
  EntitySource: DataSourceValues | null;
  EntityType: TextEntityTypeValues | null;
  EntityID: string | null;
  Source: DataSourceValues;
  Value: string;
  Language: string;
  LanguageCode: string;
  CountryCode: string | null;
  ScriptCode: string | null;
  TitleType?: string;
  IsEnabled: boolean;
  Preference: TextPreferenceValues;
  Ordering: number;
  ReferenceID: number | null;
  Inline: boolean;
  Synthesized?: boolean;
  Default?: boolean;
  Preferred?: boolean;
};

export type TextChoiceType = {
  Kind: TextKindValues;
  Step: TextChoiceStepValues;
  Language: string | null;
  Source: DataSourceValues | null;
  Text: ManagedTextType | null;
  Default: ManagedTextType | null;
};
