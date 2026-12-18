import { useRef, useState } from 'react';
import cx from 'classnames';

import Button from '@/components/Input/Button';
import { buttonSizeClasses, buttonTypeClasses } from '@/components/Input/Button.utils';
import StartSeasonImportReport from '@/components/Settings/AiringScheduleSettings/StartSeasonImportReport';
import StartSeasonOverrideRow from '@/components/Settings/AiringScheduleSettings/StartSeasonOverrideRow';
import SettingsSection from '@/components/Settings/SettingsSection';
import {
  useExportStartSeasonOverridesMutation,
  useImportStartSeasonOverridesMutation,
  useResetStartSeasonMutation,
} from '@/core/react-query/airing-schedule/mutations';
import { useStartSeasonOverridesQuery } from '@/core/react-query/airing-schedule/queries';
import toast from '@/core/toast';
import { formatStartSeasonImport } from '@/core/utilities/startSeason';

import type { StartSeasonImportSummaryType } from '@/core/types/api/airing-season';

/** The start seasons admins set by hand: exported and imported as CSV, and removed one by one. Saved at once. */
const StartSeasonOverrides = () => {
  const overridesQuery = useStartSeasonOverridesQuery();
  const { isPending: isExporting, mutate: exportOverrides } = useExportStartSeasonOverridesMutation();
  const { isPending: isImporting, mutate: importOverrides } = useImportStartSeasonOverridesMutation();
  const { isPending: isRemoving, mutate: removeOverride, variables: removingId } = useResetStartSeasonMutation();
  const [summary, setSummary] = useState<StartSeasonImportSummaryType | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const overrides = overridesQuery.data ?? [];

  const handleImport = (file?: File) => {
    if (!file) return;
    // The same file again is a new import.
    if (fileInputRef.current) fileInputRef.current.value = '';
    setSummary(null);
    importOverrides(file, {
      onSuccess: (result) => {
        setSummary(result);
        toast.success('Start season overrides imported!', formatStartSeasonImport(result));
      },
    });
  };

  return (
    <SettingsSection
      title="Start Season Overrides"
      actions={<span className="text-sm opacity-65">{overrides.length}</span>}
    >
      <div className="text-sm opacity-65">
        Anime moved to another season by hand, from a card in the season view or by importing a CSV file of
        AnidbAnimeID, Year and Season. Saved at once.
      </div>
      <div className="flex items-center gap-x-3">
        <Button
          buttonType="secondary"
          buttonSize="small"
          onClick={() => exportOverrides()}
          disabled={overrides.length === 0}
          loading={isExporting}
        >
          Export CSV
        </Button>
        <label
          className={cx(
            'rounded-lg border-2 text-sm font-semibold transition ease-in-out',
            buttonTypeClasses.secondary,
            buttonSizeClasses.small,
            isImporting ? 'cursor-default opacity-65' : 'cursor-pointer hover:bg-button-secondary-hover',
          )}
        >
          Import CSV
          <input
            type="file"
            accept=".csv,text/csv"
            className="hidden"
            disabled={isImporting}
            ref={fileInputRef}
            onChange={event => handleImport(event.target.files?.[0])}
          />
        </label>
      </div>
      {summary && <StartSeasonImportReport summary={summary} />}
      {overrides.length > 0 && (
        <div className="flex max-h-64 flex-col overflow-y-auto rounded-lg border border-panel-border bg-panel-input px-4 py-2">
          {overrides.map(override => (
            <StartSeasonOverrideRow
              key={override.AnidbAnimeID}
              override={override}
              onRemove={() => removeOverride(override.AnidbAnimeID)}
              isRemoving={isRemoving && removingId === override.AnidbAnimeID}
              disabled={isRemoving}
            />
          ))}
        </div>
      )}
    </SettingsSection>
  );
};

export default StartSeasonOverrides;
