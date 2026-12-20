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

type Props = {
  episodeId: number;
};

const NameTab = ({ episodeId }: Props) => {
  const [nameEditable, toggleNameEditable] = useToggle(true);

  const { data: choiceData, isError: choiceError, isFetching: choiceFetching } = usePreferredTextQuery({
    entitySource: 'Shoko',
    entityType: 'Episode',
    entityId: episodeId,
    kind: 'Title',
  });
  const { data: titlesData, isError: titlesError, isFetching: titlesFetching } = useEntityTextsQuery({
    entitySource: 'Shoko',
    entityType: 'Episode',
    entityId: episodeId,
    kind: 'Title',
    pageSize: 0,
  });

  const savedName = choiceData?.Text?.Value ?? choiceData?.Default?.Value ?? '';
  const [name, setName] = useSyncedState(savedName);

  const { isPending: isSaving, mutate: saveTitle } = useSavePreferredTitleMutation('Shoko', 'Episode', episodeId);
  const { isPending: isResetting, mutate: resetTitle } = useResetPreferredTitleMutation('Shoko', 'Episode', episodeId);

  const isLoading = choiceFetching || titlesFetching;
  const isMutating = isSaving || isResetting;
  const isCustom = choiceData?.Step === 'OverallPreference' || choiceData?.Step === 'LanguagePreference';
  const userTextId = choiceData?.Text?.Source === 'User' && choiceData.Text.ReferenceID === null
    ? (choiceData.Text.ID ?? undefined)
    : undefined;

  const handleEdit = () => {
    if (isLoading || isMutating) return;
    toggleNameEditable();
  };

  const handleCancel = () => {
    if (isMutating) return;
    setName(savedName);
    toggleNameEditable();
  };

  const handleSave = () => {
    if (isLoading || isMutating || name.trim() === '') return;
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
    if (isLoading || isMutating) return;
    resetTitle({ userTextId });
  };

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
    if (!choiceError) {
      nameInputIcons = [
        ...resetIcon,
        {
          icon: mdiPencilCircleOutline,
          className: 'text-panel-text-primary',
          onClick: handleEdit,
          tooltip: 'Edit name',
        },
      ];
    }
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
      {(choiceError || titlesError) && (
        <div className="m-auto text-lg font-semibold text-panel-text-danger">
          Episode data could not be loaded!
        </div>
      )}

      <Input
        id="episode-name"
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
      {nameEditable && (
        <div className="flex min-h-0 cursor-pointer overflow-y-auto rounded-lg border border-panel-border bg-panel-input p-6">
          <div className="flex grow flex-col gap-y-2 overflow-y-auto bg-panel-input pr-4">
            {titlesData?.map(title => (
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

export default NameTab;
