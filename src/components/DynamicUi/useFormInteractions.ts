import { useEffect, useRef, useState } from 'react';
import { isAxiosError } from 'axios';

import {
  useLiveEditConfigurationMutation,
  usePerformConfigurationActionMutation,
} from '@/core/react-query/configuration/mutations';
import { invalidateQueries } from '@/core/react-query/queryClient';
import toast from '@/core/toast';
import { applyResultPatch, mergeValidationErrors } from '@/core/utilities/dynamicForm';

import type { ConfigurationActionResultType, UiActionType, UiReactiveEventType } from '@/core/types/api/configuration';

const LIVE_EDIT_DELAY = 300;

type Options = {
  configurationId: string | null;
  errors: Record<string, string[]>;
  onChange: (value: Record<string, unknown>) => void;
  onErrorsChange: (errors: Record<string, string[]>) => void;
  value: Record<string, unknown>;
};

const showMessage = (message: ConfigurationActionResultType['Messages'][number]) => {
  const header = message.Title ?? 'Notice';
  if (message.Theme === 'danger') toast.error(header, message.Message);
  else if (message.Theme === 'warning') toast.warning(header, message.Message);
  else toast.info(header, message.Message);
};

const getRefusalErrors = (error: unknown): Record<string, string[]> | string => {
  if (!isAxiosError(error)) return 'The request failed.';
  const data = error.response?.data as unknown;
  if (typeof data === 'string' && data !== '') return data;
  const errors = (data as { errors?: Record<string, string[]> } | undefined)?.errors;
  return errors ?? 'The request failed.';
};

const useFormInteractions = ({ configurationId, errors, onChange, onErrorsChange, value }: Options) => {
  const liveEdit = useLiveEditConfigurationMutation(configurationId ?? '');
  const performAction = usePerformConfigurationActionMutation(configurationId ?? '');
  const [pendingAction, setPendingAction] = useState<string | null>(null);

  // Debounced requests go out after the render that asked for them.
  const latest = useRef({ errors, value });
  useEffect(() => {
    latest.current = { errors, value };
  });

  // `onChange` may feed another configuration's draft once this form is gone, so late answers must not reach it.
  const isActive = useRef(true);
  const timers = useRef(new Map<string, ReturnType<typeof setTimeout>>());
  const sequence = useRef({ applied: 0, sent: 0 });
  useEffect(() => {
    isActive.current = true;
    const pending = timers.current;
    return () => {
      isActive.current = false;
      for (const timer of pending.values()) clearTimeout(timer);
    };
  }, []);

  const applyToForm = (result: ConfigurationActionResultType) => {
    if (result.PatchOperations && result.PatchOperations.length > 0) {
      const next = applyResultPatch(latest.current.value, result.PatchOperations);
      latest.current = { ...latest.current, value: next };
      onChange(next);
    }

    const nextErrors = mergeValidationErrors(latest.current.errors, result);
    latest.current = { ...latest.current, errors: nextErrors };
    onErrorsChange(nextErrors);

    if (result.Redirect) {
      if (result.Redirect.OpenInNewTab) window.open(result.Redirect.Location, '_blank', 'noopener,noreferrer');
      else window.location.assign(result.Redirect.Location);
    }
  };

  const applyResult = (result: ConfigurationActionResultType) => {
    for (const message of result.Messages) showMessage(message);
    if (result.ShowSaveMessage) toast.success('Saved');
    if (result.Refresh && configurationId !== null) invalidateQueries(['configuration', configurationId]);
    if (isActive.current) applyToForm(result);
  };

  const sendLiveEdit = (path: string, event: UiReactiveEventType) => {
    sequence.current.sent += 1;
    const ticket = sequence.current.sent;
    liveEdit.mutateAsync({ draft: latest.current.value, event, path }).then((result) => {
      // A newer answer is already in; an older one would put the form back.
      if (!isActive.current || ticket < sequence.current.applied) return;
      sequence.current.applied = ticket;
      applyResult(result);
    }).catch((error: unknown) => {
      // A refusal names the fields at fault. Other failures stay quiet: live edits are best effort.
      const refusal = getRefusalErrors(error);
      if (typeof refusal === 'string' || !isActive.current || ticket < sequence.current.applied) return;
      sequence.current.applied = ticket;
      onErrorsChange(refusal);
    });
  };

  const onReact = (path: string, event: UiReactiveEventType) => {
    if (configurationId === null) return;
    const key = `${path}|${event}`;
    clearTimeout(timers.current.get(key));
    timers.current.set(
      key,
      setTimeout(() => {
        timers.current.delete(key);
        sendLiveEdit(path, event);
      }, LIVE_EDIT_DELAY),
    );
  };

  const onAction = (action: UiActionType, path: string) => {
    if (configurationId === null) return;
    setPendingAction(action.Name);
    performAction.mutateAsync({ actionName: action.Name, draft: latest.current.value, path }).then(applyResult).catch(
      (error: unknown) => {
        const refusal = getRefusalErrors(error);
        if (typeof refusal === 'string') toast.error(action.Title, refusal);
        else if (isActive.current) onErrorsChange(refusal);
      },
    ).finally(() => setPendingAction(null));
  };

  return { onAction, onReact, pendingAction };
};

export default useFormInteractions;
