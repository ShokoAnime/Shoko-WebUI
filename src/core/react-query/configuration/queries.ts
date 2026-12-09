import { useQuery } from '@tanstack/react-query';

import { axios } from '@/core/axios';
import { resolveSchemaRefs } from '@/core/react-query/configuration/helpers';

import type { FormSchemaType, UiDefinitionDocumentType } from '@/core/types/api/configuration';

export const useConfigurationSchemaQuery = (id: string) =>
  useQuery<FormSchemaType>({
    queryFn: () => axios.get(`Configuration/${id}/Schema`),
    queryKey: ['configuration', id, 'schema'],
    select: resolveSchemaRefs,
  });

export const useConfigurationQuery = (id: string, enabled = true) =>
  useQuery<Record<string, unknown>>({
    queryFn: () => axios.get(`Configuration/${id}`),
    queryKey: ['configuration', id],
    enabled,
  });

export const useConfigurationUiDefinitionQuery = (id: string, enabled = true) =>
  useQuery<UiDefinitionDocumentType>({
    queryFn: () => axios.get(`Configuration/${id}/UiDefinition`),
    queryKey: ['configuration', id, 'ui-definition'],
    enabled,
  });
