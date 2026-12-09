import { useMutation } from '@tanstack/react-query';

import { axios } from '@/core/axios';
import { invalidateQueries } from '@/core/react-query/queryClient';

import type { ConfigurationActionResultType, UiOptionType, UiReactiveEventType } from '@/core/types/api/configuration';

/** Overwrites a configuration through `PUT Configuration/{id}`. A refused save answers with `ValidationErrors`. */
export const useUpdateConfigurationMutation = (id: string) =>
  useMutation({
    mutationFn: (configuration: Record<string, unknown>) =>
      axios.put<unknown, ConfigurationActionResultType>(`Configuration/${id}`, configuration),
    onSuccess: (result) => {
      if (result.ValidationErrors && Object.keys(result.ValidationErrors).length > 0) return;
      invalidateQueries(['configuration', id]);
    },
  });

type DraftRequest = { draft: unknown, path?: string };

/** Asks the configuration's live-edit handlers about an edit made at `path`, before anything is saved. */
export const useLiveEditConfigurationMutation = (id: string) =>
  useMutation({
    mutationFn: ({ draft, event, path = '' }: DraftRequest & { event: UiReactiveEventType }) =>
      axios.post<unknown, ConfigurationActionResultType>(`Configuration/${id}/LiveEdit`, draft, {
        params: { path, reactiveEventType: event },
      }),
  });

/** Invokes one of the configuration's action buttons on the draft; `path` is the container chain the client walked. */
export const usePerformConfigurationActionMutation = (id: string) =>
  useMutation({
    mutationFn: ({ actionName, draft, path = '' }: DraftRequest & { actionName: string }) =>
      axios.post<unknown, ConfigurationActionResultType>(`Configuration/${id}/PerformAction`, draft, {
        params: { actionName, path },
      }),
  });

export const useValidateConfigurationMutation = (id: string) =>
  useMutation({
    mutationFn: (draft: unknown) =>
      axios.post<unknown, ConfigurationActionResultType>(`Configuration/${id}/Validate`, draft),
  });

/** Lists the choices only the server can enumerate for the element at `path`, as seen from the unsaved draft. */
export const useConfigurationOptionsMutation = (id: string) =>
  useMutation({
    mutationFn: ({ draft, path }: DraftRequest & { path: string }) =>
      axios.post<unknown, UiOptionType[]>(`Configuration/${id}/Options`, draft, { params: { path } }),
  });
