import type { DataSourceValues } from '@/core/types/api/common';
import type { TextEntityTypeValues, TextKindValues } from '@/core/types/api/text-management';

export type PreferredTextRequestType = {
  entitySource: DataSourceValues;
  entityType: TextEntityTypeValues;
  entityId: number | string;
  kind: TextKindValues;
};

export type SavePreferredOverviewRequestType = {
  value: string;
  existingUserTextId?: number;
};

export type ResetPreferredOverviewRequestType = {
  userTextId?: number;
};
