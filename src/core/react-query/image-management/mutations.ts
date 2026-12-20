import { useMutation } from '@tanstack/react-query';

import { axios } from '@/core/axios';
import { imageEntityLabels } from '@/core/react-query/image-management/helpers';
import { invalidateQueries } from '@/core/react-query/queryClient';
import toast from '@/core/toast';

import type { UploadEntityImageRequestType } from '@/core/react-query/image-management/types';
import type { DataSourceValues } from '@/core/types/api/common';
import type { ImageCrossReferenceType, ImageSlimType } from '@/core/types/api/image-management';
import type { TextEntityTypeValues } from '@/core/types/api/text-management';

const invalidateEntityImageQueries = (
  entitySource: DataSourceValues,
  entityType: TextEntityTypeValues,
  entityId: number | string,
) => {
  invalidateQueries(['image-management', 'cross-references', entitySource, entityType, entityId]);
  invalidateQueries(['series']);
};

export const useDeleteImageMutation = () =>
  useMutation({
    mutationFn: (imageID: string) => axios.delete(`Image/Management/${imageID}`),
    onSuccess: () => {
      toast.success('Image deleted.');
      invalidateQueries(['image-management']);
      invalidateQueries(['episode']);
      invalidateQueries(['series']);
      invalidateQueries(['group']);
      invalidateQueries(['filter', 'preview']);
    },
    onError: () => toast.error('Failed to delete image.'),
  });

export const useUploadEntityImageMutation = (
  entitySource: DataSourceValues,
  entityType: TextEntityTypeValues,
  entityId: number | string,
) =>
  useMutation({
    mutationFn: async ({ file, imageType }: UploadEntityImageRequestType) => {
      const formData = new FormData();
      formData.append('file', file);
      const uploaded = await axios.post<unknown, ImageSlimType>('Image/Management/Upload', formData);
      return axios.post<unknown, ImageCrossReferenceType>(
        `Image/Management/CrossReference/Entity/${entitySource}/${entityType}/${entityId}`,
        {
          ImageID: uploaded.UID,
          ImageType: imageType,
          IsEnabled: true,
          IsPreferred: false,
        },
      );
    },
    onSuccess: (_, { imageType }) => {
      toast.success(`${imageEntityLabels[imageType]} uploaded successfully!`);
      invalidateEntityImageQueries(entitySource, entityType, entityId);
    },
    onError: (_, { imageType }) => toast.error(`Failed to upload ${imageEntityLabels[imageType].toLowerCase()}`),
  });

export const useSetPreferredImageXrefMutation = (
  entitySource: DataSourceValues,
  entityType: TextEntityTypeValues,
  entityId: number | string,
) =>
  useMutation({
    mutationFn: (xrefId: number) =>
      axios.put<unknown, ImageCrossReferenceType>(`Image/Management/CrossReference/${xrefId}/Preferred`),
    onSuccess: () => {
      toast.success('Preferred image has been set.');
      invalidateEntityImageQueries(entitySource, entityType, entityId);
    },
    onError: () => toast.error('Failed to set preferred image.'),
  });

export const useUnsetPreferredImageXrefMutation = (
  entitySource: DataSourceValues,
  entityType: TextEntityTypeValues,
  entityId: number | string,
) =>
  useMutation({
    mutationFn: (xrefId: number) => axios.delete(`Image/Management/CrossReference/${xrefId}/Preferred`),
    onSuccess: () => {
      toast.success('Preferred image has been unset.');
      invalidateEntityImageQueries(entitySource, entityType, entityId);
    },
    onError: () => toast.error('Failed to unset preferred image.'),
  });
