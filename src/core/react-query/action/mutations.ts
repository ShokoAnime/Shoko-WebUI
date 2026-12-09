import { useMutation } from '@tanstack/react-query';

import { axios } from '@/core/axios';

export const useRunActionMutation = () =>
  useMutation({
    mutationFn: (action: string) => axios.get(`Action/${action}`),
  });

// A valid invocation answers with an empty body; a refusal is a validation problem or plain text.
export const useInvokeActionMutation = (invokeUrl: string) =>
  useMutation({
    meta: { handlesErrors: true },
    mutationFn: (parameters: Record<string, unknown> | undefined) =>
      axios.post<unknown, unknown>(invokeUrl, parameters),
  });
