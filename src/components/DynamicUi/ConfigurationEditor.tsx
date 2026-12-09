import { mdiLoading } from '@mdi/js';
import { Icon } from '@mdi/react';
import { isEqual } from 'lodash';

import DynamicUiForm from '@/components/DynamicUi/DynamicUiForm';
import Button from '@/components/Input/Button';
import { useUpdateConfigurationMutation } from '@/core/react-query/configuration/mutations';
import { useConfigurationQuery } from '@/core/react-query/configuration/queries';
import toast from '@/core/toast';
import useSyncedState from '@/hooks/useSyncedState';

type Props = {
  configurationId: string;
  saveLabel: string;
  subject: string;
  enabled?: boolean;
  onSaved?: () => void;
};

const toDraft = (data: Record<string, unknown> | undefined) => data ?? {};
const noErrors = () => ({}) as Record<string, string[]>;

const ConfigurationEditor = ({ configurationId, enabled = true, onSaved, saveLabel, subject }: Props) => {
  const configQuery = useConfigurationQuery(configurationId, enabled && configurationId !== '');
  const [draft, setDraft] = useSyncedState(configQuery.data, toDraft);
  const [errors, setErrors] = useSyncedState(configQuery.data, noErrors);
  const isEdited = configQuery.isSuccess && !isEqual(configQuery.data, draft);

  const { isPending, mutate: saveConfiguration } = useUpdateConfigurationMutation(configurationId);

  const handleSave = () => {
    saveConfiguration(draft, {
      onSuccess: (result) => {
        if (Object.keys(result.ValidationErrors ?? {}).length > 0) {
          setErrors(result.ValidationErrors ?? {});
          toast.error(`${subject} were not saved!`, 'Fix the highlighted settings and try again.');
          return;
        }
        toast.success(`${subject} saved!`);
        onSaved?.();
      },
    });
  };

  if (configQuery.isError) return <div className="text-panel-text-danger">Failed to load the settings.</div>;
  if (!configQuery.isSuccess) {
    return (
      <div className="flex justify-center text-panel-text-primary">
        <Icon path={mdiLoading} size={3} spin />
      </div>
    );
  }

  return (
    <>
      <DynamicUiForm
        source={{ id: configurationId, kind: 'configuration' }}
        errors={errors}
        onChange={setDraft}
        onErrorsChange={setErrors}
        savedValue={configQuery.data}
        value={draft}
        hideHeader
      />
      <div className="flex justify-end gap-x-3 font-semibold">
        <Button
          buttonType="secondary"
          buttonSize="normal"
          onClick={() => {
            setDraft(toDraft(configQuery.data));
            setErrors({});
          }}
          disabled={!isEdited || isPending}
        >
          Discard
        </Button>
        <Button
          buttonType="primary"
          buttonSize="normal"
          onClick={handleSave}
          disabled={!isEdited || isPending}
          loading={isPending}
        >
          {saveLabel}
        </Button>
      </div>
    </>
  );
};

export default ConfigurationEditor;
