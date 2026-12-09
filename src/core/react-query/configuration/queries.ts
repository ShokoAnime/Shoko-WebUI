import { keepPreviousData, useQuery } from '@tanstack/react-query';

import { axios } from '@/core/axios';
import { resolveSchemaRefs } from '@/core/react-query/configuration/helpers';

import type {
  ConfigurationInfoType,
  FormSchemaType,
  UiDefinitionDocumentType,
  UiOptionType,
  UiSourceType,
} from '@/core/types/api/configuration';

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

export const useUiDefinitionQuery = (source: UiSourceType, enabled = true) =>
  useQuery<UiDefinitionDocumentType>({
    queryFn: () => axios.get(`${source.kind === 'action' ? 'Action' : 'Configuration'}/${source.id}/UiDefinition`),
    queryKey: [source.kind, source.id, 'ui-definition'],
    enabled,
  });

export const useUiOptionsQuery = (source: UiSourceType, path: string, draft: unknown, enabled: boolean) =>
  useQuery<UiOptionType[]>({
    queryFn: () =>
      axios.post(
        `${source.kind === 'action' ? source.invokeUrl : `Configuration/${source.id}`}/Options`,
        draft,
        { params: { path } },
      ),
    queryKey: [source.kind, source.id, 'options', source.kind === 'action' ? source.invokeUrl : '', path, draft],
    enabled,
    // Every edit makes a new key holding the whole draft, so unused ones are dropped at once.
    gcTime: 0,
    placeholderData: keepPreviousData,
    retry: false,
  });

// Every configuration reported `IsHidden` on a real server, so without `hidden` the list comes back empty.
export const useConfigurationListQuery = () =>
  useQuery<ConfigurationInfoType[]>({
    queryFn: () => axios.get('Configuration', { params: { hidden: true } }),
    queryKey: ['configuration', 'list'],
  });
