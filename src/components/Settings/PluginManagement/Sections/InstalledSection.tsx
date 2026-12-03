import { mdiLoading } from '@mdi/js';
import { Icon } from '@mdi/react';
import { find, map, sortBy } from 'lodash';

import InsetPanel from '@/components/Panels/InsetPanel';
import InstalledPlugin from '@/components/Settings/PluginManagement/InstalledPlugin';
import { usePluginsQuery } from '@/core/react-query/plugin/queries';

type Props = {
  query: string;
};

const InstalledSection = ({ query }: Props) => {
  const pluginsQuery = usePluginsQuery({ query });
  // The list holds one version of each plugin, so an installed update is only found among all versions.
  const pendingPluginsQuery = usePluginsQuery({ allVersions: true, restartPending: 'only' });

  if (pluginsQuery.isPending) {
    return (
      <div className="flex grow items-center justify-center text-panel-text-primary">
        <Icon path={mdiLoading} spin size={4} />
      </div>
    );
  }

  if (pluginsQuery.isError) {
    return (
      <InsetPanel className="flex flex-col gap-y-2 p-6">
        <div className="text-lg font-semibold">Installed plugins unavailable</div>
        <div className="opacity-65">
          Installed plugin data could not be loaded.
        </div>
      </InsetPanel>
    );
  }

  // Failed plugins first: they are what keeps the server from starting.
  const plugins = sortBy(pluginsQuery.data, plugin => !plugin.HasFailed);

  if (plugins.length === 0) {
    return <InsetPanel className="p-6">No installed plugins found.</InsetPanel>;
  }

  return (
    <div className="flex flex-col gap-y-4">
      {map(plugins, plugin => (
        <InstalledPlugin
          key={plugin.ID}
          plugin={plugin}
          pendingVersion={find(
            pendingPluginsQuery.data,
            pending => pending.ID === plugin.ID && pending.Version !== plugin.Version,
          )?.Version}
        />
      ))}
    </div>
  );
};

export default InstalledSection;
