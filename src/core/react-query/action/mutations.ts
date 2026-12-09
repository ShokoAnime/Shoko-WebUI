import { useMutation } from '@tanstack/react-query';

import { axios } from '@/core/axios';

export const useRunActionMutation = () =>
  useMutation({
    mutationFn: (action: string) => axios.get(`Action/${action}`),
  });

type InvokeRequest = { invokeUrl: string, parameters?: Record<string, unknown> };

// A valid invocation answers with an empty body; a refusal is a validation problem or plain text.
export const useInvokeActionMutation = () =>
  useMutation({
    meta: { handlesErrors: true },
    mutationFn: ({ invokeUrl, parameters }: InvokeRequest) => axios.post<unknown, unknown>(invokeUrl, parameters),
  });
