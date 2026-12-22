import { useHotkeys } from 'react-hotkeys-hook';
import { mdiCheckUnderlineCircleOutline, mdiCloseCircleOutline, mdiPencilCircleOutline } from '@mdi/js';
import cx from 'classnames';
import { useToggle } from 'usehooks-ts';

import SortNameInput from '@/components/Collection/SortNameInput';
import Input from '@/components/Input/Input';
import { useOverrideSeriesTitleMutation } from '@/core/react-query/series/mutations';
import { useSeriesQuery } from '@/core/react-query/series/queries';
import useSyncedState from '@/hooks/useSyncedState';

import type { EndIcon } from '@/components/Input/Input';

type Props = {
  seriesId: number;
};

const NameTab = ({ seriesId }: Props) => {
  const [nameEditable, toggleNameEditable] = useToggle(true);

  const { data: seriesData, isError, isFetching, isSuccess } = useSeriesQuery(seriesId, { includeDataFrom: ['AniDB'] });

  const [name, setName] = useSyncedState(seriesData?.Name ?? '');

  const { isPending: isSaving, mutate: overrideTitle } = useOverrideSeriesTitleMutation(seriesId);

  const handleSave = () => {
    if (!nameEditable || isFetching || isSaving || !isSuccess || name.trim() === '') return;
    if (name === seriesData?.Name) {
      toggleNameEditable();
      return;
    }
    overrideTitle(name, {
      onSuccess: () => toggleNameEditable(),
    });
  };

  useHotkeys(
    'enter',
    handleSave,
    {
      enabled: nameEditable && !isFetching && !isSaving && isSuccess && name.trim() !== '',
      enableOnFormTags: ['input'],
      ignoreEventWhen: event =>
        event.target instanceof HTMLButtonElement
        || (event.target instanceof HTMLInputElement && event.target.id === 'sort-name'),
      scopes: ['modal', 'primary'],
    },
  );

  let nameInputIcons: EndIcon[] = [];
  if (!nameEditable || isFetching) {
    nameInputIcons = [
      {
        icon: mdiPencilCircleOutline,
        className: 'text-panel-text-primary',
        onClick: toggleNameEditable,
        tooltip: 'Edit name',
      },
    ];
  } else if (isSuccess) {
    nameInputIcons = [
      {
        icon: mdiCloseCircleOutline,
        className: 'text-panel-text-danger',
        onClick: () => {
          setName(seriesData.Name ?? '');
          toggleNameEditable();
        },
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

  return (
    <div className="flex h-full flex-col">
      {isError && (
        <div className="m-auto text-lg font-semibold text-panel-text-danger">
          Series data could not be loaded!
        </div>
      )}

      <Input
        id="name"
        type="text"
        onChange={event => setName(event.target.value)}
        value={name}
        placeholder={isFetching ? 'Loading...' : undefined}
        label="Name"
        className="mb-4"
        inputClassName={cx(nameInputIcons.length > 1 ? 'pr-20' : 'pr-12', 'truncate')}
        endIcons={nameInputIcons}
        disabled={!nameEditable}
      />
      {nameEditable && (
        <div className="mb-4 flex min-h-0 cursor-pointer overflow-y-auto rounded-lg border border-panel-border bg-panel-input p-6">
          <div className="flex grow flex-col gap-y-2 overflow-y-auto bg-panel-input pr-4">
            {seriesData?.AniDB?.Titles.map(title => (
              <div
                className="flex justify-between transition-colors last:border-none hover:text-panel-text-primary"
                key={title.Name + title.Language}
                onClick={() => setName(title.Name)}
              >
                <div>{title.Name}</div>
                <div className="shrink-0 text-right uppercase">{title.Language}</div>
              </div>
            ))}
          </div>
        </div>
      )}
      <SortNameInput
        defaultSortName={seriesData?.SortName ?? ''}
        entityId={seriesId}
        entityType="Series"
      />
    </div>
  );
};

export default NameTab;
