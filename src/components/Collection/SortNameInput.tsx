import type { ChangeEvent } from 'react';
import { useHotkeys } from 'react-hotkeys-hook';
import { mdiCheckUnderlineCircleOutline, mdiCloseCircleOutline, mdiPencilCircleOutline, mdiRestore } from '@mdi/js';
import cx from 'classnames';
import { useToggle } from 'usehooks-ts';

import Input from '@/components/Input/Input';
import { useResetSortTitleMutation, useSaveSortTitleMutation } from '@/core/react-query/text-management/mutations';
import { useEntityTextsQuery } from '@/core/react-query/text-management/queries';
import useSyncedState from '@/hooks/useSyncedState';

import type { EndIcon } from '@/components/Input/Input';

type Props = {
  className?: string;
  defaultSortName: string;
  entityId: number;
  entityType: 'Collection' | 'Series';
};

const SortNameInput = ({ className, defaultSortName, entityId, entityType }: Props) => {
  const { data: sortTitles, isError, isFetching, isPending } = useEntityTextsQuery({
    entitySource: 'Shoko',
    entityType,
    entityId,
    kind: 'Title',
    source: 'User',
    titleType: 'Sort',
    pageSize: 0,
  });

  const userSortTitle = sortTitles?.find(
    title => title.Source === 'User' && title.ReferenceID === null && title.Language === 'unk',
  );
  const savedSortName = userSortTitle?.IsEnabled ? userSortTitle.Value : '';

  const [sortName, setSortName] = useSyncedState(savedSortName);
  const [sortNameEditable, toggleSortNameEditable] = useToggle(false);

  const { isPending: isSaving, mutate: saveSortTitle } = useSaveSortTitleMutation('Shoko', entityType, entityId);
  const { isPending: isResetting, mutate: resetSortTitle } = useResetSortTitleMutation('Shoko', entityType, entityId);

  const isMutating = isSaving || isResetting;

  const handleEdit = () => {
    if (isFetching || isMutating) return;
    if (sortName === '') {
      setSortName(defaultSortName);
    }
    toggleSortNameEditable();
  };

  const handleCancel = () => {
    if (isMutating) return;
    setSortName(savedSortName);
    toggleSortNameEditable();
  };

  const handleSave = () => {
    if (isFetching || isMutating) return;

    if (savedSortName === '' && sortName === defaultSortName) {
      setSortName('');
      toggleSortNameEditable();
      return;
    }

    if (sortName.trim() === '') {
      if (userSortTitle?.ID != null) {
        resetSortTitle({ userTextId: userSortTitle.ID }, { onSuccess: toggleSortNameEditable });
      } else {
        setSortName('');
        toggleSortNameEditable();
      }
      return;
    }

    if (sortName === savedSortName && userSortTitle?.IsEnabled) {
      toggleSortNameEditable();
      return;
    }

    saveSortTitle(
      {
        existingUserTextId: userSortTitle?.ID ?? undefined,
        value: sortName,
      },
      { onSuccess: toggleSortNameEditable },
    );
  };

  const handleReset = () => {
    if (isFetching || isMutating || userSortTitle?.ID == null) return;
    resetSortTitle({ userTextId: userSortTitle.ID });
  };

  useHotkeys(
    'enter',
    handleSave,
    {
      enabled: sortNameEditable && !isFetching && !isMutating && !isError,
      enableOnFormTags: ['input'],
      ignoreEventWhen: event => !(event.target instanceof HTMLInputElement && event.target.id === 'sort-name'),
      scopes: ['modal', 'primary'],
    },
  );

  let endIcons: EndIcon[] = [];
  if (!sortNameEditable || isFetching) {
    if (!isError) {
      endIcons = [
        ...(savedSortName !== ''
          ? [{
            icon: mdiRestore,
            className: 'text-panel-text-danger',
            onClick: handleReset,
            tooltip: 'Reset sort name',
          }]
          : []),
        {
          icon: mdiPencilCircleOutline,
          className: 'text-panel-text-primary',
          onClick: handleEdit,
          tooltip: 'Edit sort name',
        },
      ];
    }
  } else {
    endIcons = [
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
        tooltip: 'Save sort name',
      },
    ];
  }

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    setSortName(event.target.value);
  };

  return (
    <div className={className}>
      <Input
        id="sort-name"
        type="text"
        label="Sort Name"
        value={sortName}
        onChange={handleChange}
        placeholder={isPending ? 'Loading...' : defaultSortName}
        inputClassName={cx(endIcons.length > 1 ? 'pr-20' : 'pr-12', 'truncate')}
        endIcons={endIcons}
        autoFocus={sortNameEditable}
        autoSelect
        disabled={!sortNameEditable || isFetching || isMutating || isError}
      />
      {isError && (
        <span className="mt-1 block text-sm font-semibold text-panel-text-danger">
          Sort name could not be loaded!
        </span>
      )}
    </div>
  );
};

export default SortNameInput;
