import { useParams } from 'react-router';

import ConfigurationEditor from '@/components/DynamicUi/ConfigurationEditor';
import SettingsDivider from '@/components/Settings/SettingsDivider';
import SettingsHeader from '@/components/Settings/SettingsHeader';
import TabPills from '@/components/TabPills';
import { useConfigurationListQuery } from '@/core/react-query/configuration/queries';
import { invalidateQueries } from '@/core/react-query/queryClient';
import useNavigateVoid from '@/hooks/useNavigateVoid';

const PluginConfigurationSettings = () => {
  const { configId: configurationId = '' } = useParams();
  const navigate = useNavigateVoid();

  const configurations = useConfigurationListQuery().data;
  const configuration = configurations?.find(item => item.ID === configurationId);
  const siblings = configurations?.filter(item => item.Plugin.ID === configuration?.Plugin.ID && !item.IsBase) ?? [];
  const title = configuration
    ? `${siblings.length > 1 ? configuration.Name : configuration.Plugin.Name} Settings`
    : 'Plugin Settings';

  return (
    <>
      <SettingsHeader title={title}>
        {configuration?.Description ?? 'Saved with the button below, not with the core settings.'}
      </SettingsHeader>

      <SettingsDivider />

      {siblings.length > 1 && (
        <TabPills
          tabs={siblings.map(item => ({
            active: item.ID === configurationId,
            id: item.ID,
            name: <span>{item.Name}</span>,
            onClick: () => navigate(`/webui/settings/plugin/config/${item.ID}`),
          }))}
        />
      )}
      {configuration && configuration.RestartPendingFor.length > 0 && (
        <div className="text-sm text-panel-text-warning">
          {`A restart is needed for ${configuration.RestartPendingFor.join(', ')} to take effect.`}
        </div>
      )}
      <ConfigurationEditor
        configurationId={configurationId}
        key={configurationId}
        onSaved={() => {
          // The pending restart is reported with the configuration, not with its settings.
          invalidateQueries(['configuration', 'list']);
          invalidateQueries(['plugin', 'list']);
        }}
        saveLabel="Save"
        subject={title}
      />
    </>
  );
};

export default PluginConfigurationSettings;
