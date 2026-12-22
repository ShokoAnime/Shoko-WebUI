import type { DataSourceValues, ImageEntityValues } from '@/core/types/api/common';
import type { TextEntityTypeValues } from '@/core/types/api/text-management';

export type EntityImageCrossReferencesRequestType = {
  entitySource: DataSourceValues;
  entityType: TextEntityTypeValues;
  entityId: number | string;
  imageType?: ImageEntityValues;
  isEnabled?: boolean;
  includeImage?: boolean;
};

export type UploadEntityImageRequestType = {
  file: File;
  imageType: ImageEntityValues;
};
