import type { DataSourceValues } from '@/core/types/api/common';
import type { TextEntityTypeValues, TextKindValues } from '@/core/types/api/text-management';

export type PreferredTextRequestType = {
  entitySource: DataSourceValues;
  entityType: TextEntityTypeValues;
  entityId: number | string;
  kind: TextKindValues;
};

export type EntityTextsRequestType = {
  entitySource: DataSourceValues;
  entityType: TextEntityTypeValues;
  entityId: number | string;
  kind?: TextKindValues;
  source?: DataSourceValues;
  titleType?: string;
  isEnabled?: boolean;
  pageSize?: number;
  page?: number;
};

export type SavePreferredOverviewRequestType = {
  value: string;
  existingUserTextId?: number;
};

export type ResetPreferredOverviewRequestType = {
  userTextId?: number;
};

export type SavePreferredTitleRequestType = {
  value: string;
  existingUserTextId?: number;
};

export type ResetPreferredTitleRequestType = {
  userTextId?: number;
};

export type SaveSortTitleRequestType = {
  value: string;
  existingUserTextId?: number;
};

export type ResetSortTitleRequestType = {
  userTextId: number;
};
