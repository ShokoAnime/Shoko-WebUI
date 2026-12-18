import { useState } from 'react';
import { isEqual } from 'lodash';

import { PaneSpinner } from '@/components/Calendar/PaneState';
import DynamicUiForm from '@/components/DynamicUi/DynamicUiForm';
import AiringProviderList from '@/components/Settings/AiringScheduleSettings/AiringProviderList';
import StartSeasonOverrides from '@/components/Settings/AiringScheduleSettings/StartSeasonOverrides';
import SettingsDivider from '@/components/Settings/SettingsDivider';
import SettingsHeader from '@/components/Settings/SettingsHeader';
import SettingsSection from '@/components/Settings/SettingsSection';
import { sortAiringProviders, withAiringOption, withAiringProviders } from '@/core/react-query/airing-schedule/draft';
import {
  useAiringProvidersQuery,
  useAiringScheduleConfigurationQuery,
} from '@/core/react-query/airing-schedule/queries';
import { useConfigurationQuery } from '@/core/react-query/configuration/queries';
import { useCurrentUserQuery } from '@/core/react-query/user/queries';
import useSettingsContext from '@/hooks/useSettingsContext';

const loadError = <div className="m-auto font-semibold text-panel-text-danger">Failed to load the settings.</div>;

const loading = <PaneSpinner />;

const hiddenOptions = ['PreferredChannels', 'PreferredTracks'];

const AiringScheduleSettingsContent = ({ configurationId }: { configurationId: string }) => {
  const { airingScheduleDraft: draft, setAiringScheduleDraft: setDraft } = useSettingsContext();
  const providersQuery = useAiringProvidersQuery();
  const configQuery = useConfigurationQuery(configurationId);
  const [errors, setErrors] = useState<Record<string, string[]>>({});
  // The start season overrides are saved at once, and only for admins.
  const isAdmin = useCurrentUserQuery().data?.IsAdmin ?? false;

  if (providersQuery.isError || configQuery.isError) return loadError;
  if (providersQuery.isPending || configQuery.isPending) return loading;

  const serverProviders = sortAiringProviders(providersQuery.data);
  const providers = draft.providers ?? serverProviders;
  const serverOptions = configQuery.data;
  const options = { ...serverOptions, ...draft.options };

  return (
    <>
      <SettingsHeader title="Airing Schedule">
        Choose the providers Shoko gets broadcast and streaming times from. A provider is active while any of its kinds
        is on. Everything here waits for Save at the bottom of the page, except a provider&apos;s own settings, which
        are saved with their own button, and the start season overrides, which are saved at once.
      </SettingsHeader>

      <SettingsDivider />

      {providers.length === 0
        ? <div className="opacity-65">No airing schedule provider is installed.</div>
        : (
          <AiringProviderList
            providers={providers}
            onChange={value => setDraft(withAiringProviders(draft, serverProviders, value))}
          />
        )}

      <SettingsDivider />

      <SettingsSection title="General Options">
        <DynamicUiForm
          source={{ id: configurationId, kind: 'configuration' }}
          errors={errors}
          onChange={(value) => {
            const changed = Object.keys(value).filter(key => !isEqual(value[key], options[key]));
            setDraft(changed.reduce(
              (current, key) => withAiringOption(current, serverOptions, key, value[key]),
              draft,
            ));
          }}
          onErrorsChange={setErrors}
          savedValue={serverOptions}
          value={options}
          hiddenMembers={hiddenOptions}
          hideHeader
          hideReadOnly
        />
      </SettingsSection>

      {isAdmin && (
        <>
          <SettingsDivider />

          <StartSeasonOverrides />
        </>
      )}
    </>
  );
};

const AiringScheduleSettings = () => {
  const configurationQuery = useAiringScheduleConfigurationQuery();
  if (configurationQuery.isError) return loadError;
  if (!configurationQuery.data) return loading;
  return <AiringScheduleSettingsContent configurationId={configurationQuery.data.ID} />;
};

export default AiringScheduleSettings;
