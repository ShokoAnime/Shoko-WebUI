import type { ChangeEvent } from 'react';

import Button from '@/components/Input/Button';
import TextArea from '@/components/Input/TextArea';
import {
  useResetPreferredOverviewMutation,
  useSavePreferredOverviewMutation,
} from '@/core/react-query/text-management/mutations';
import { usePreferredTextQuery } from '@/core/react-query/text-management/queries';
import useSyncedState from '@/hooks/useSyncedState';

type Props = {
  episodeId: number;
};

const DescriptionTab = ({ episodeId }: Props) => {
  const { data: choiceData, isError, isFetching, isPending } = usePreferredTextQuery({
    entitySource: 'Shoko',
    entityType: 'Episode',
    entityId: episodeId,
    kind: 'Overview',
  });

  const savedDescription = choiceData?.Text?.Value ?? choiceData?.Default?.Value ?? '';
  const [description, setDescription] = useSyncedState(savedDescription);

  const { isPending: isSaving, mutate: saveOverview } = useSavePreferredOverviewMutation(
    'Shoko',
    'Episode',
    episodeId,
  );
  const { isPending: isResetting, mutate: resetOverview } = useResetPreferredOverviewMutation(
    'Shoko',
    'Episode',
    episodeId,
  );

  if (isError) {
    return (
      <div className="flex h-full">
        <div className="m-auto text-lg font-semibold text-panel-text-danger">
          Episode data could not be loaded!
        </div>
      </div>
    );
  }

  const isMutating = isSaving || isResetting;
  const hasChanges = description !== savedDescription;
  const isBlank = description.trim() === '';
  const isCustom = choiceData?.Step === 'OverallPreference' || choiceData?.Step === 'LanguagePreference';
  const userTextId = choiceData?.Text?.Source === 'User' && choiceData.Text.ReferenceID === null
    ? (choiceData.Text.ID ?? undefined)
    : undefined;

  const handleChange = (event: ChangeEvent<HTMLTextAreaElement>) => {
    setDescription(event.target.value);
  };

  const handleSave = () => {
    if (isBlank || !hasChanges) return;
    saveOverview({ existingUserTextId: userTextId, value: description });
  };

  const handleReset = () => {
    resetOverview({ userTextId });
  };

  return (
    <div className="flex h-full flex-col gap-y-4">
      <div className="flex items-center justify-between">
        <label htmlFor="episode-description" className="text-base font-semibold">
          Description
        </label>
        {choiceData && (
          <span className="text-sm text-panel-text opacity-65">
            {isCustom ? 'Custom' : 'Automatic'}
          </span>
        )}
      </div>
      <TextArea
        id="episode-description"
        rows={12}
        value={description}
        onChange={handleChange}
        placeholder={isPending ? 'Loading...' : 'Episode description not available.'}
        disabled={isFetching || isMutating}
      />
      <div className="mt-auto flex justify-end gap-x-2">
        {isCustom && (
          <Button
            buttonType="secondary"
            buttonSize="normal"
            onClick={handleReset}
            loading={isResetting}
            disabled={isFetching || isMutating}
            tooltip="Restore automatic description from linked metadata sources"
          >
            Reset to Default
          </Button>
        )}
        <Button
          buttonType="secondary"
          buttonSize="normal"
          onClick={() => setDescription(savedDescription)}
          disabled={isFetching || isMutating || !hasChanges}
        >
          Cancel
        </Button>
        <Button
          buttonType="primary"
          buttonSize="normal"
          onClick={handleSave}
          loading={isSaving}
          disabled={isFetching || isMutating || isBlank || !hasChanges}
        >
          Save
        </Button>
      </div>
    </div>
  );
};

export default DescriptionTab;
