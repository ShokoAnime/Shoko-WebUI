import { useState } from 'react';
import { Navigate } from 'react-router';
import { mdiLoading } from '@mdi/js';
import { Icon } from '@mdi/react';

import PluginManagementPageFrame from '@/components/Settings/PluginManagement/PluginManagementPageFrame';
import PluginManagementPageHeader from '@/components/Settings/PluginManagement/PluginManagementPageHeader';
import PluginManagementSections from '@/components/Settings/PluginManagement/PluginManagementSections';
import PluginRestartPanel from '@/components/Settings/PluginManagement/PluginRestartPanel';
import StartupMessagePanel from '@/components/Settings/PluginManagement/StartupMessagePanel';
import SettingsDivider from '@/components/Settings/SettingsDivider';
import ToastContainer from '@/components/ToastContainer';
import { useServerStatusQuery } from '@/core/react-query/init/queries';
import { useSelector } from '@/core/store';

import type { PluginManagementSectionType } from '@/components/Settings/PluginManagement/PluginManagementSections.utils';

const STATUS_POLL_INTERVAL_MS = 15_000;

// Plugin management for a server that failed to start, reached from the status page. No login is needed then.
const PluginManagementPage = () => {
  const lifecycleAction = useSelector(state => state.serverLifecycle.action);
  const serverStatusQuery = useServerStatusQuery(STATUS_POLL_INTERVAL_MS);
  const [section, setSection] = useState<PluginManagementSectionType>('installed');

  if (serverStatusQuery.isError || lifecycleAction !== 'idle') return <Navigate to="/webui/status" replace />;

  if (serverStatusQuery.isPending) {
    return (
      <div className="flex grow items-center justify-center text-panel-text-primary">
        <Icon path={mdiLoading} spin size={4} />
      </div>
    );
  }

  const { RequiresSetupToken: requiresSetupToken, StartupMessage: startupMessage, State: serverState } =
    serverStatusQuery.data;
  if (serverState === 'Started') return <Navigate to="/webui/settings/plugin-management" replace />;
  if (serverState === 'Waiting') return <Navigate to="/webui/firstrun/plugins" replace />;
  // The status page asks for the setup token.
  if (serverState !== 'Failed' || requiresSetupToken) return <Navigate to="/webui/status" replace />;

  return (
    <>
      <title>Plugin Management | Shoko</title>
      <ToastContainer toastPosition="bottom-right" />
      <PluginManagementPageFrame>
        <PluginManagementPageHeader />
        {startupMessage && <StartupMessagePanel message={startupMessage} />}
        <PluginRestartPanel>
          Changes to plugins take effect once the server is restarted.
        </PluginRestartPanel>
        <SettingsDivider />
        <PluginManagementSections section={section} onSectionChange={setSection} />
      </PluginManagementPageFrame>
    </>
  );
};

export default PluginManagementPage;
