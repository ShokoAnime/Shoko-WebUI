import { useHotkeys } from 'react-hotkeys-hook';
import { mdiCheckUnderlineCircleOutline, mdiCloseCircleOutline, mdiPencilCircleOutline, mdiRestore } from '@mdi/js';
import cx from 'classnames';
import { useToggle } from 'usehooks-ts';

import Input from '@/components/Input/Input';
import {
  useResetPreferredTitleMutation,
  useSavePreferredTitleMutation,
} from '@/core/react-query/text-management/mutations';
import { useEntityTextsQuery, usePreferredTextQuery } from '@/core/react-query/text-management/queries';
import useSyncedState from '@/hooks/useSyncedState';

import type { EndIcon } from '@/components/Input/Input';
import type { DataSourceValues } from '@/core/types/api/common';
import type { TextEntityTypeValues } from '@/core/types/api/text-management';

type Props = {
  entityId: number | string;
  entityLabel: 'Episode' | 'Season';
  entitySource: DataSourceValues;
  entityType: TextEntityTypeValues;
};

const TextNameTab = ({ entityId, entityLabel, entitySource, entityType }: Props) => {
  const [nameEditable, toggleNameEditable] = useToggle(true);

  const { data: choiceData, isError: choiceError, isFetching: choiceFetching } = usePreferredTextQuery({
    entitySource,
    entityType,
    entityId,
    kind: 'Title',
  });
  const { data: titlesData, isError: titlesError, isFetching: titlesFetching } = useEntityTextsQuery({
    entitySource,
    entityType,
    entityId,
    kind: 'Title',
    pageSize: 0,
  });

  const savedName = choiceData?.Text?.Value ?? choiceData?.Default?.Value ?? '';
  const [name, setName] = useSyncedState(savedName);

  const { isPending: isSaving, mutate: saveTitle } = useSavePreferredTitleMutation(
    entitySource,
    entityType,
    entityId,
  );
  const { isPending: isResetting, mutate: resetTitle } = useResetPreferredTitleMutation(
    entitySource,
    entityType,
    entityId,
  );

  const isLoading = choiceFetching || titlesFetching;
  const isMutating = isSaving || isResetting;
  const isCustom = choiceData?.Step === 'OverallPreference' || choiceData?.Step === 'LanguagePreference';
  const userTextId = choiceData?.Text?.Source === 'User' && choiceData.Text.ReferenceID === null
    ? (choiceData.Text.ID ?? undefined)
    : undefined;
  const selectableTitles = titlesData?.filter(title => title.TitleType !== 'Sort');

  const handleEdit = () => {
    if (choiceError || isLoading || isMutating) return;
    toggleNameEditable();
  };

  const handleCancel = () => {
    if (isMutating) return;
    setName(savedName);
    toggleNameEditable();
  };

  const handleSave = () => {
    if (choiceError || isLoading || isMutating || name.trim() === '') return;
    if (name === savedName) {
      toggleNameEditable();
      return;
    }
    saveTitle(
      { existingUserTextId: userTextId, value: name },
      { onSuccess: toggleNameEditable },
    );
  };

  const handleReset = () => {
    if (choiceError || isLoading || isMutating) return;
    resetTitle({ userTextId });
  };

  useHotkeys(
    'enter',
    handleSave,
    {
      enabled: !choiceError && nameEditable && !isLoading && !isMutating && name.trim() !== '',
      enableOnFormTags: ['input'],
      ignoreEventWhen: event => event.target instanceof HTMLButtonElement,
      scopes: ['modal', 'primary'],
    },
  );

  if (choiceError) {
    return (
      <div className="flex h-full">
        <div className="m-auto text-lg font-semibold text-panel-text-danger">
          {`${entityLabel} data could not be loaded!`}
        </div>
      </div>
    );
  }

  const resetIcon: EndIcon[] = isCustom
    ? [{
      icon: mdiRestore,
      className: 'text-panel-text-danger',
      onClick: handleReset,
      tooltip: 'Reset name',
    }]
    : [];

  let nameInputIcons: EndIcon[] = [];
  if (!nameEditable || isLoading) {
    nameInputIcons = [
      ...resetIcon,
      {
        icon: mdiPencilCircleOutline,
        className: 'text-panel-text-primary',
        onClick: handleEdit,
        tooltip: 'Edit name',
      },
    ];
  } else {
    nameInputIcons = [
      ...resetIcon,
      {
        icon: mdiCloseCircleOutline,
        className: 'text-panel-text-danger',
        onClick: handleCancel,
        tooltip: 'Cancel',
      },
      {
        icon: mdiCheckUnderlineCircleOutline,
        className: 'text-panel-text-primary',
        onClick: handleSave,
        tooltip: 'Save name',
      },
    ];
  }

  let inputPaddingClass = 'pr-12';
  if (nameInputIcons.length === 2) inputPaddingClass = 'pr-20';
  else if (nameInputIcons.length >= 3) inputPaddingClass = 'pr-28';

  return (
    <div className="flex h-full flex-col">
      <Input
        id={`${entityLabel.toLowerCase()}-name`}
        type="text"
        onChange={event => setName(event.target.value)}
        value={name}
        placeholder={isLoading ? 'Loading...' : undefined}
        label="Name"
        className="mb-4"
        inputClassName={cx(inputPaddingClass, 'truncate')}
        endIcons={nameInputIcons}
        autoFocus={nameEditable}
        autoSelect
        disabled={!nameEditable || isLoading || isMutating}
      />
      {titlesError && (
        <span className="mb-4 block text-sm font-semibold text-panel-text-danger">
          {`${entityLabel} title suggestions could not be loaded!`}
        </span>
      )}
      {nameEditable && selectableTitles && selectableTitles.length > 0 && (
        <div className="flex min-h-0 cursor-pointer overflow-y-auto rounded-lg border border-panel-border bg-panel-input p-6">
          <div className="flex grow flex-col gap-y-2 overflow-y-auto bg-panel-input pr-4">
            {selectableTitles.map(title => (
              <div
                className="flex justify-between gap-x-4 transition-colors last:border-none hover:text-panel-text-primary"
                key={title.ID ?? `${title.Source}-${title.Language}-${title.Value}`}
                onClick={() => setName(title.Value)}
              >
                <div>{title.Value}</div>
                <div className="shrink-0 text-right uppercase">{title.Language}</div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default TextNameTab;
