import type { ChangeEvent } from 'react';
import { useHotkeys } from 'react-hotkeys-hook';

import Button from '@/components/Input/Button';
import TextArea from '@/components/Input/TextArea';
import {
  useResetPreferredOverviewMutation,
  useSavePreferredOverviewMutation,
} from '@/core/react-query/text-management/mutations';
import { usePreferredTextQuery } from '@/core/react-query/text-management/queries';
import useSyncedState from '@/hooks/useSyncedState';

import type { DataSourceValues } from '@/core/types/api/common';
import type { TextEntityTypeValues } from '@/core/types/api/text-management';

type Props = {
  entityId: number | string;
  entityLabel: 'Series' | 'Episode' | 'Season';
  entitySource: DataSourceValues;
  entityType: TextEntityTypeValues;
  resetTooltip: string;
  rows?: number;
};

const TextDescriptionTab = ({
  entityId,
  entityLabel,
  entitySource,
  entityType,
  resetTooltip,
  rows = 12,
}: Props) => {
  const { data: choiceData, isError, isFetching, isPending } = usePreferredTextQuery({
    entitySource,
    entityType,
    entityId,
    kind: 'Overview',
  });

  const savedDescription = choiceData?.Text?.Value ?? choiceData?.Default?.Value ?? '';
  const [description, setDescription] = useSyncedState(savedDescription);

  const { isPending: isSaving, mutate: saveOverview } = useSavePreferredOverviewMutation(
    entitySource,
    entityType,
    entityId,
  );
  const { isPending: isResetting, mutate: resetOverview } = useResetPreferredOverviewMutation(
    entitySource,
    entityType,
    entityId,
  );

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

  useHotkeys(
    'enter',
    handleSave,
    {
      enabled: !isError && !isFetching && !isMutating && !isBlank && hasChanges,
      enableOnFormTags: false,
      ignoreEventWhen: event => event.target instanceof HTMLButtonElement,
      scopes: ['modal', 'primary'],
    },
  );

  if (isError) {
    return (
      <div className="flex h-full">
        <div className="m-auto text-lg font-semibold text-panel-text-danger">
          {`${entityLabel} data could not be loaded!`}
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-full flex-col gap-y-4">
      <div className="flex items-center justify-between">
        <label htmlFor={`${entityLabel.toLowerCase()}-description`} className="text-base font-semibold">
          Description
        </label>
        {choiceData && (
          <span className="text-sm text-panel-text opacity-65">
            {isCustom ? 'Custom' : 'Automatic'}
          </span>
        )}
      </div>
      <TextArea
        id={`${entityLabel.toLowerCase()}-description`}
        rows={rows}
        value={description}
        onChange={handleChange}
        placeholder={isPending ? 'Loading...' : `${entityLabel} description not available.`}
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
            tooltip={resetTooltip}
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

export default TextDescriptionTab;
