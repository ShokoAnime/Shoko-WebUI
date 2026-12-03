import { useState } from 'react';
import { mdiCogOutline, mdiPower, mdiTrashCanOutline } from '@mdi/js';
import { Icon } from '@mdi/react';
import cx from 'classnames';

import { Badge } from '@/components/Badge';
import ConfirmationPromptModal from '@/components/Dialogs/ConfirmationPromptModal';
import Button from '@/components/Input/Button';
import Checkbox from '@/components/Input/Checkbox';
import InsetPanel from '@/components/Panels/InsetPanel';
import { useServerStatusQuery } from '@/core/react-query/init/queries';
import { useDeleteAllPluginVersionsMutation, useUpdatePluginMutation } from '@/core/react-query/plugin/mutations';
import toast from '@/core/toast';
import useNavigateVoid from '@/hooks/useNavigateVoid';

import type { PluginInfoType } from '@/core/types/api/plugin';

type Props = {
  // Another version of the plugin that takes this one's place on the next restart, after an update.
  pendingVersion?: string;
  plugin: PluginInfoType;
};

const InstalledPlugin = ({ pendingVersion, plugin }: Props) => {
  const navigate = useNavigateVoid();
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [purgeConfiguration, setPurgeConfiguration] = useState(false);
  // The settings page needs a started server, and this card is also shown after a failed start and during setup.
  const isServerStarted = useServerStatusQuery().data?.State === 'Started';

  const { isPending: isUninstallPending, mutateAsync: uninstallPlugin } = useDeleteAllPluginVersionsMutation();
  const { isPending: isUpdatePending, mutate: updatePlugin } = useUpdatePluginMutation();

  const handleUninstall = async () => {
    await uninstallPlugin({ pluginId: plugin.ID, purgeConfiguration })
      .then(() => toast.success('Plugin uninstalled!', plugin.Name))
      .catch(() => toast.error('Failed to uninstall plugin', plugin.Name));
  };

  const thumbnailUrl = plugin.Thumbnail ? `/api/v3/Plugin/${plugin.ID}/Thumbnail` : null;
  return (
    <InsetPanel className="flex gap-x-4 p-4">
      <div className="h-24 w-44 shrink-0 rounded-lg">
        {thumbnailUrl
          ? <img src={thumbnailUrl} alt={plugin.Name} className="max-h-24 w-44 rounded-lg object-contain" />
          : <div className="size-full rounded-lg bg-panel-background-alt" />}
      </div>
      <div className="flex min-w-0 grow flex-col gap-y-2">
        <div className="flex items-center justify-between gap-x-2">
          <div className="flex items-center gap-x-2 text-lg font-semibold">
            {plugin.Name}
            <Badge className="bg-panel-background-alt">
              {plugin.Version}
            </Badge>
          </div>
          <div className="flex gap-x-2">
            {isServerStarted && plugin.Configuration && (
              <Button
                onClick={() => navigate(`/webui/settings/plugin/config/${plugin.Configuration?.ID}`)}
                disabled={!plugin.IsActive}
                tooltip={plugin.IsActive ? 'Settings' : 'Settings are unavailable while the plugin is inactive'}
              >
                <Icon path={mdiCogOutline} size={0.9} className="text-panel-text-primary" />
              </Button>
            )}
            <Button
              onClick={() => updatePlugin({ pluginId: plugin.ID, isEnabled: !plugin.IsEnabled })}
              loading={isUpdatePending}
              disabled={!plugin.CanEnableOrDisable}
              tooltip={
                /* oxlint-disable-next-line no-nested-ternary -- nested ternary composes the enable/disable tooltip */
                plugin.CanEnableOrDisable
                  ? (plugin.IsEnabled ? 'Disable' : 'Enable')
                  : 'Cannot be enabled/disabled'
              }
            >
              <Icon
                path={mdiPower}
                size={0.9}
                className={cx('text-panel-text-primary', !plugin.IsEnabled && 'opacity-65')}
              />
            </Button>
            <Button
              onClick={() => setConfirmDelete(true)}
              loading={isUninstallPending}
              disabled={!plugin.CanUninstall || !plugin.IsInstalled}
              tooltip={
                /* oxlint-disable-next-line no-nested-ternary -- nested ternary composes the uninstall tooltip */
                plugin.IsInstalled
                  ? (plugin.CanUninstall ? 'Uninstall' : 'Cannot be uninstalled')
                  : 'Already uninstalled'
              }
            >
              <Icon path={mdiTrashCanOutline} size={0.9} className="text-panel-text-danger" />
            </Button>
          </div>
        </div>

        <div className="text-sm opacity-65">
          {plugin.Description}
        </div>

        {plugin.HasFailed && (
          <div className="rounded-lg border border-panel-text-danger px-3 py-2 text-sm wrap-anywhere">
            <span className="font-semibold text-panel-text-danger">Failed to start:&nbsp;</span>
            {plugin.FailureReason ?? 'No reason was given. See the server log.'}
          </div>
        )}

        <div className="flex gap-x-2">
          {plugin.HasFailed && (
            <Badge className="bg-panel-text-danger text-button-primary-text">
              Failed
            </Badge>
          )}

          {(!plugin.IsInstalled || !plugin.IsEnabled) && (
            <Badge className="bg-panel-background-alt">
              {plugin.IsInstalled ? 'Disabled' : 'Uninstalled'}
            </Badge>
          )}

          {(plugin.RestartPending || pendingVersion) && (
            <Badge className="bg-panel-text-warning text-button-primary-text">
              {pendingVersion ? `Restart required to load ${pendingVersion}` : 'Restart required'}
            </Badge>
          )}

          {!plugin.CanLoad && (
            <Badge className="bg-panel-text-danger text-button-primary-text">
              Incompatible
            </Badge>
          )}
        </div>
      </div>

      <ConfirmationPromptModal
        onConfirm={handleUninstall}
        onClose={() => setConfirmDelete(false)}
        show={confirmDelete}
        confirmButtonType="danger"
        confirmText="Uninstall"
        title={`Uninstall ${plugin.Name}`}
      >
        <div className="flex flex-wrap">
          Do you want to uninstall the plugin&nbsp;
          <span className="font-semibold text-panel-text-important">{plugin.Name}</span>
          ?
        </div>

        <InsetPanel className="px-4 py-3">
          <Checkbox
            id="plugin-uninstall-purge-configuration"
            isChecked={purgeConfiguration}
            label="Remove plugin configuration"
            labelRight
            onChange={event => setPurgeConfiguration(event.target.checked)}
          />
          <div className="mt-2 text-sm opacity-65">
            Leave unchecked to keep configuration if the plugin is reinstalled later.
          </div>
        </InsetPanel>
      </ConfirmationPromptModal>
    </InsetPanel>
  );
};

export default InstalledPlugin;
