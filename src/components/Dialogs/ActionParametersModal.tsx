import { useRef } from 'react';
import { useHotkeys } from 'react-hotkeys-hook';
import { isAxiosError } from 'axios';

import DynamicUiForm from '@/components/DynamicUi/DynamicUiForm';
import FormStatus from '@/components/DynamicUi/FormStatus';
import Button from '@/components/Input/Button';
import ModalPanel from '@/components/Panels/ModalPanel';
import { useInvokeActionMutation } from '@/core/react-query/action/mutations';
import { useUiDefinitionQuery } from '@/core/react-query/configuration/queries';
import toast from '@/core/toast';
import { getRefusalFieldErrors, getRefusalMessages } from '@/core/utilities/dynamicForm';
import { createDefaultValue } from '@/core/utilities/dynamicValues';
import useSyncedState from '@/hooks/useSyncedState';
import useToggleModalKeybinds from '@/hooks/useToggleModalKeybinds';

import type { ActionInfoType } from '@/core/types/api/action';

type Props = {
  action: ActionInfoType;
  invokeUrl: string;
  onClose: () => void;
  show: boolean;
};

const noErrors = () => ({}) as Record<string, string[]>;

const ParametersForm = ({ action, invokeUrl, onClose, show }: Props) => {
  const source = { id: action.ID, invokeUrl, kind: 'action' } as const;
  const definitionQuery = useUiDefinitionQuery(source, show);
  const [parameters, setParameters] = useSyncedState(definitionQuery.data, (document) => {
    const initial = document ? createDefaultValue(document.Root, document.Definitions) : {};
    return (initial ?? {}) as Record<string, unknown>;
  });
  const [errors, setErrors] = useSyncedState(definitionQuery.data, noErrors);
  // Form-level errors sit at the top, out of sight once the user has scrolled down.
  const scrollRef = useRef<HTMLDivElement>(null);
  const { isPending, mutate: invoke } = useInvokeActionMutation();

  useToggleModalKeybinds(show, 'modal');
  useHotkeys('escape', () => !isPending && onClose(), { scopes: 'modal' });

  const handleRun = () => {
    invoke({ invokeUrl, parameters }, {
      onSuccess: () => {
        toast.success(`Running action "${action.Name}"`);
        onClose();
      },
      onError: (error) => {
        scrollRef.current?.scrollTo({ top: 0 });
        const data = isAxiosError(error) ? (error.response?.data as unknown) : undefined;
        const fieldErrors = getRefusalFieldErrors(data);
        if (fieldErrors) {
          setErrors(fieldErrors);
          return;
        }
        const [reason] = getRefusalMessages(data);
        setErrors({ '': [reason ?? 'The action could not be started.'] });
      },
    });
  };

  return (
    <ModalPanel
      show={show}
      onRequestClose={isPending ? undefined : onClose}
      size="md"
      header={<div className="text-xl font-semibold">{action.Name}</div>}
    >
      <div ref={scrollRef} className="flex max-h-[60vh] flex-col gap-y-4 overflow-y-auto pr-2">
        {action.Description && <div className="text-sm opacity-65">{action.Description}</div>}
        {action.RequiresConfirmation && action.ConfirmationMessage && <div>{action.ConfirmationMessage}</div>}
        {definitionQuery.isSuccess
          ? (
            <DynamicUiForm
              errors={errors}
              onChange={setParameters}
              onErrorsChange={setErrors}
              source={source}
              value={parameters}
              hideHeader
            />
          )
          : <FormStatus errorText="Failed to load the action parameters." isError={definitionQuery.isError} />}
      </div>
      <div className="flex justify-end gap-x-3 font-semibold">
        <Button onClick={onClose} buttonType="secondary" className="px-5 py-2" disabled={isPending}>
          Cancel
        </Button>
        <Button
          onClick={handleRun}
          buttonType="primary"
          className="px-5 py-2"
          disabled={!definitionQuery.isSuccess}
          loading={isPending}
        >
          {action.RequiresConfirmation ? 'Confirm & Run' : 'Run'}
        </Button>
      </div>
    </ModalPanel>
  );
};

// Keyed so that one target's parameters never carry over to another.
const ActionParametersModal = ({ invokeUrl, ...rest }: Props) => (
  <ParametersForm key={invokeUrl} invokeUrl={invokeUrl} {...rest} />
);

export default ActionParametersModal;
