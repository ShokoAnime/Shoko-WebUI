import { useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import { Outlet, useLocation } from 'react-router';
import { mdiCheckboxBlankCircleOutline, mdiCheckboxMarkedCircleOutline, mdiCircleHalfFull, mdiLoading } from '@mdi/js';
import { Icon } from '@mdi/react';
import { siDiscord } from 'simple-icons';

import Button from '@/components/Input/Button';
import SetupTokenForm from '@/components/SetupTokenForm';
import ShokoIcon from '@/components/ShokoIcon';
import ToastContainer from '@/components/ToastContainer';
import { useServerStatusQuery, useVersionQuery } from '@/core/react-query/init/queries';
import { emptyMetadataDraft, isMetadataDraftEmpty, saveMetadataDraft } from '@/core/react-query/metadata/draft';
import { usePatchSettingsMutation } from '@/core/react-query/settings/mutations';
import { useSettingsQuery } from '@/core/react-query/settings/queries';
import { useSelector } from '@/core/store';
import useDocsUrl from '@/hooks/useDocsUrl';
import useNavigateVoid from '@/hooks/useNavigateVoid';
import useSyncedState from '@/hooks/useSyncedState';

import type { SettingValueType } from '@/core/types/context';

const MenuItem = ({ id, text }: { text: string, id: string }) => {
  const { pathname } = useLocation();
  const saved = useSelector(state => state.firstrun.saved);

  let path = mdiCheckboxBlankCircleOutline;
  if (pathname === `/webui/firstrun/${id}`) path = mdiCircleHalfFull;
  else if (saved[id]) path = mdiCheckboxMarkedCircleOutline;

  return (
    <div key={id} className="flex items-center gap-x-7 text-xl font-semibold">
      <Icon
        path={path}
        className="text-panel-icon-action"
        size={1}
      />
      {text}
    </div>
  );
};

const FirstRunPage = () => {
  const navigate = useNavigateVoid();

  const versionQuery = useVersionQuery();
  const serverStatusQuery = useServerStatusQuery();
  // Nothing past the status is answered until the server has the setup token it asks for.
  const requiresSetupToken = serverStatusQuery.data?.RequiresSetupToken ?? false;
  const settingsQuery = useSettingsQuery(serverStatusQuery.isSuccess && !requiresSetupToken);
  const settings = settingsQuery.data;
  const { mutateAsync: patchSettings } = usePatchSettingsMutation();
  const [isPersistent, setIsPersistent] = useState(false);
  const docsUrl = useDocsUrl();

  useEffect(() => {
    if (
      (serverStatusQuery.isSuccess || serverStatusQuery.isError) && !isPersistent && !serverStatusQuery.isPending
      && serverStatusQuery.data?.State !== 'Waiting'
    ) {
      navigate('../login', { replace: true });
    }
  }, [
    navigate,
    serverStatusQuery.data,
    serverStatusQuery.isError,
    serverStatusQuery.isPending,
    serverStatusQuery.isSuccess,
    isPersistent,
  ]);

  // Draft re-syncs to the server value when the settings query refetches (initial load and after
  // each save), while preserving in-progress edits between saves.
  const [newSettings, setNewSettings] = useSyncedState(settings);
  // The metadata step's provider changes, sent with the settings.
  const [metadataDraft, setMetadataDraft] = useState(emptyMetadataDraft);

  const updateSetting = (
    type: string,
    key: string,
    value: SettingValueType,
  ) => {
    const tempSettings: Record<string, SettingValueType> = {
      ...(newSettings[type] as Record<string, SettingValueType>),
      [key]: value,
    };
    setNewSettings({ ...newSettings, [type]: tempSettings });
  };

  // A provider change that fails shows its error and stays in the draft for another try.
  const saveSettings = async () => {
    await patchSettings(newSettings);
    if (!isMetadataDraftEmpty(metadataDraft)) setMetadataDraft(await saveMetadataDraft(metadataDraft));
  };

  let parsedVersion: ReactNode = <Icon path={mdiLoading} spin size={1} className="ml-2 text-panel-icon-action" />;
  if (!versionQuery.isFetching && versionQuery.data) {
    parsedVersion = versionQuery.data.Server.ReleaseChannel !== 'Stable'
      ? `${versionQuery.data.Server.Version}-${versionQuery.data.Server.ReleaseChannel} (${
        versionQuery.data.Server.Commit?.slice(0, 7)
      })`
      : versionQuery.data.Server.Version;
  }

  return (
    <>
      <ToastContainer toastPosition="bottom-right" />
      <div className="flex w-full justify-center">
        <div className="flex size-full max-w-480 gap-x-6 p-6">
          <div className="flex w-125 flex-col items-center rounded-lg border border-panel-border bg-panel-background-transparent p-6">
            <div className="flex flex-col items-center gap-y-4">
              <ShokoIcon className="size-32" />
              <div className="flex items-center gap-x-2 font-semibold">
                Version:&nbsp;
                {parsedVersion}
              </div>
            </div>

            <div className="-mt-48 flex grow flex-col justify-center gap-y-4 p-4">
              <MenuItem text="Acknowledgement" id="acknowledgement" />
              <MenuItem text="Local Account" id="local-account" />
              <MenuItem text="AniDB Account" id="anidb-account" />
              <MenuItem text="Metadata Sources" id="metadata-sources" />
              <MenuItem text="Plugins" id="plugins" />
              <MenuItem text="Start Server" id="start-server" />
              <MenuItem text="Managed Folders" id="managed-folders" />
              <MenuItem text="Data Collection" id="data-collection" />
            </div>

            <div className="flex w-full flex-col gap-y-4 font-semibold">
              <Button
                buttonType="primary"
                className="flex items-center justify-center gap-x-1 py-2"
                onClick={() => window.open('https://discord.gg/vpeHDsg', '_blank')}
              >
                Get Help on&nbsp;
                <Icon path={siDiscord.path} size={0.75} />
                &nbsp;Discord
              </Button>
              <Button
                buttonType="primary"
                className="py-2"
                onClick={() => window.open(docsUrl, '_blank')}
              >
                Documentation
              </Button>
            </div>
          </div>

          <div className="flex grow flex-col items-center justify-center rounded-lg border border-panel-border bg-panel-background-transparent p-6">
            {requiresSetupToken
              ? (
                <div className="w-full max-w-152">
                  <SetupTokenForm />
                </div>
              )
              : (
                <Outlet
                  context={{
                    fetching: settingsQuery.isFetching,
                    metadataDraft,
                    newSettings,
                    setIsPersistent,
                    setMetadataDraft,
                    setNewSettings,
                    updateSetting,
                    saveSettings,
                  }}
                />
              )}
          </div>
        </div>
        <div className="login-image-default fixed top-0 left-0 -z-10 size-full opacity-20" />
      </div>
    </>
  );
};

export default FirstRunPage;
