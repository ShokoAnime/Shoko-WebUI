import type { ChangeEvent } from 'react';
import { useHotkeys } from 'react-hotkeys-hook';

import Button from '@/components/Input/Button';
import TextArea from '@/components/Input/TextArea';
import { usePatchGroupMutation } from '@/core/react-query/group/mutations';
import { useGroupQuery } from '@/core/react-query/group/queries';
import useSyncedState from '@/hooks/useSyncedState';

type Props = {
  groupId: number;
};

const DescriptionTab = ({ groupId }: Props) => {
  const { data: groupData, isError, isFetching, isPending: isGroupPending } = useGroupQuery(groupId);
  const [description, setDescription] = useSyncedState(groupData?.Description ?? '');
  const { isPending: isSaving, mutate: patchGroup } = usePatchGroupMutation();

  const savedDescription = groupData?.Description ?? '';
  const hasChanges = description !== savedDescription;
  const isBlank = description.trim() === '';

  const handleChange = (event: ChangeEvent<HTMLTextAreaElement>) => {
    setDescription(event.target.value);
  };

  const handleSave = () => {
    if (isBlank || !hasChanges) return;
    patchGroup({
      groupId,
      seriesId: groupData?.IDs.MainSeries ?? 0,
      operations: [
        { op: 'replace', path: 'Description', value: description },
        { op: 'replace', path: 'HasCustomDescription', value: true },
      ],
    });
  };

  const handleReset = () => {
    patchGroup({
      groupId,
      seriesId: groupData?.IDs.MainSeries ?? 0,
      operations: [
        { op: 'replace', path: 'HasCustomDescription', value: false },
      ],
    });
  };

  useHotkeys(
    'enter',
    handleSave,
    {
      enabled: !isError && !isFetching && !isSaving && !isBlank && hasChanges,
      enableOnFormTags: false,
      ignoreEventWhen: event => event.target instanceof HTMLButtonElement,
      scopes: ['modal', 'primary'],
    },
  );

  if (isError) {
    return (
      <div className="flex h-full">
        <div className="m-auto text-lg font-semibold text-panel-text-danger">
          Group data could not be loaded!
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-full flex-col gap-y-4">
      <div className="flex items-center justify-between">
        <label htmlFor="group-description" className="text-base font-semibold">
          Description
        </label>
        {groupData && (
          <span className="text-sm text-panel-text opacity-65">
            {groupData.HasCustomDescription ? 'Custom' : 'Automatic'}
          </span>
        )}
      </div>
      <TextArea
        id="group-description"
        rows={12}
        value={description}
        onChange={handleChange}
        placeholder={isGroupPending ? 'Loading...' : undefined}
        disabled={isFetching || isSaving}
      />
      <div className="mt-auto flex justify-end gap-x-2">
        {groupData?.HasCustomDescription && (
          <Button
            buttonType="secondary"
            buttonSize="normal"
            onClick={handleReset}
            loading={isSaving}
            disabled={isFetching || isSaving}
            tooltip="Restore automatic description from the main series"
          >
            Reset to Default
          </Button>
        )}
        <Button
          buttonType="secondary"
          buttonSize="normal"
          onClick={() => setDescription(savedDescription)}
          disabled={isFetching || isSaving || !hasChanges}
        >
          Cancel
        </Button>
        <Button
          buttonType="primary"
          buttonSize="normal"
          onClick={handleSave}
          loading={isSaving}
          disabled={isFetching || isSaving || isBlank || !hasChanges}
        >
          Save
        </Button>
      </div>
    </div>
  );
};

export default DescriptionTab;
