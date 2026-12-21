import type { PaginationType } from '@/core/types/api';
import type { ImageEntityValues } from '@/core/types/api/common';
import type { Operation } from 'fast-json-patch';

export type GroupsInfiniteRequestType = {
  randomImages?: boolean;
  startsWith?: string;
  topLevelOnly?: boolean;
  includeEmpty?: boolean;
} & PaginationType;

export type PatchGroupRequestType = {
  groupId: number;
  seriesId: number;
  operations: Operation[];
};

export type CreateGroupRequestType = {
  seriesId: number;
  name?: string;
};

export type MoveSeriesGroupRequestType = {
  seriesId: number;
  groupId: number;
};

export type UploadGroupImageRequestType = {
  file: File;
  imageType: ImageEntityValues;
  groupId: number;
};
