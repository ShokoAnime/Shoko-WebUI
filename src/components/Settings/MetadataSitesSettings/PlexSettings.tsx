import { useEffect, useState } from 'react';
import type { ChangeEvent } from 'react';
import AnimateHeight from 'react-animate-height';
import { mdiLoading } from '@mdi/js';
import { Icon } from '@mdi/react';
import cx from 'classnames';
import { map, pull, toNumber } from 'lodash';

import Button from '@/components/Input/Button';
import Checkbox from '@/components/Input/Checkbox';
import SelectSmall from '@/components/Input/SelectSmall';
import SettingsSection from '@/components/Settings/SettingsSection';
import {
  useChangePlexLibrariesMutation,
  useChangePlexServerMutation,
  useInvalidatePlexTokenMutation,
} from '@/core/react-query/plex/mutations';
import {
  usePlexLibrariesQuery,
  usePlexLoginUrlQuery,
  usePlexServersQuery,
  usePlexStatusQuery,
} from '@/core/react-query/plex/queries';
import { invalidateQueries } from '@/core/react-query/queryClient';
import { usePatchSettingsMutation } from '@/core/react-query/settings/mutations';
import { useSettingsQuery } from '@/core/react-query/settings/queries';
import toast from '@/core/toast';
import useSettingsContext from '@/hooks/useSettingsContext';
import useSyncedState from '@/hooks/useSyncedState';

const PlexLinkButton = () => {
  const settings = useSettingsQuery().data;

  const [plexPollingInterval, setPlexPollingInterval] = useState(0);

  const loginUrlQuery = usePlexLoginUrlQuery(false);
  const isAuthenticated = usePlexStatusQuery(plexPollingInterval);
  const { isPending: isInvalidateTokenPending, mutate: invalidatePlexToken } = useInvalidatePlexTokenMutation();
  const { mutate: patchSettings } = usePatchSettingsMutation();

  const handleLogin = () => {
    window.open(loginUrlQuery?.data, '_blank');
    setPlexPollingInterval(1000);
    toast.info('Checking Plex login status!', '', {
      autoClose: false,
      draggable: false,
      closeOnClick: false,
      toastId: 'plex-status',
    });
  };

  const invalidateToken = () => {
    invalidatePlexToken(undefined, {
      onSuccess: () => {
        // Cleanup libraries and server from settings because server won't do so.
        const { Plex: plexSettings } = settings;
        patchSettings({
          ...settings,
          Plex: {
            ...plexSettings,
            Libraries: [],
            Server: '',
          },
        });
      },
    });
  };

  const fetchLoginUrl = () => {
    loginUrlQuery.refetch().catch(console.error);
  };

  useEffect(() => {
    if (isAuthenticated.data) {
      // oxlint-disable-next-line react/set-state-in-effect -- stop polling once Plex is authenticated
      setPlexPollingInterval(0);
      toast.dismiss('plex-status');
    }
  }, [isAuthenticated.data]);

  if (isAuthenticated.data) {
    return (
      <Button
        onClick={invalidateToken}
        loading={isInvalidateTokenPending}
        loadingSize={0.65}
        buttonType="danger"
        buttonSize="small"
      >
        Unlink
      </Button>
    );
  }

  if (loginUrlQuery?.data) {
    return (
      <Button
        onClick={handleLogin}
        loading={plexPollingInterval !== 0}
        loadingSize={0.65}
        buttonType="primary"
        buttonSize="small"
      >
        Login
      </Button>
    );
  }

  return (
    <Button
      onClick={fetchLoginUrl}
      loading={loginUrlQuery.isFetching || isAuthenticated.isFetching}
      loadingSize={0.65}
      buttonType="primary"
      buttonSize="small"
    >
      Authenticate
    </Button>
  );
};

const PlexSettings = () => {
  const { newSettings } = useSettingsContext();
  const { Plex: plexSettings } = newSettings;

  const [serverId, setServerId] = useSyncedState(plexSettings.Server ?? '');

  const isAuthenticated = usePlexStatusQuery().data ?? false;
  const serversQuery = usePlexServersQuery(isAuthenticated);
  const librariesQuery = usePlexLibrariesQuery(isAuthenticated && serversQuery.isSuccess && !!plexSettings.Server);
  const { mutate: changeServer } = useChangePlexServerMutation();
  const { isPending: changeLibraryPending, mutate: changeLibraries } = useChangePlexLibrariesMutation();

  const handleServerChange = (event: ChangeEvent<HTMLSelectElement>) => {
    // Optimistic update
    setServerId(event.target.value);

    // Revert optimistic update if save fails
    changeServer(event.target.value, {
      onSuccess: () => invalidateQueries(['settings']),
      onError: () => setServerId(plexSettings.Server),
    });
  };

  const handleLibraryChange = (event: ChangeEvent<HTMLInputElement>) => {
    const key = toNumber(event.target.id);

    const newLibraries = plexSettings.Libraries.slice();
    if (event.target.checked) newLibraries.push(key);
    else pull(newLibraries, key);

    changeLibraries(newLibraries, {
      onSuccess: () => invalidateQueries(['settings']),
    });
  };

  return (
    <SettingsSection
      title="Plex Options"
      actions={<PlexLinkButton />}
    >
      <div className={cx('flex flex-col gap-y-2', !isAuthenticated && 'pointer-events-none opacity-65')}>
        <div>
          These options are only for libraries using the legacy ShokoRelay.bundle agent. The Shoko Relay plugin is set
          up from its own dashboard.
        </div>
        <SelectSmall
          label="Server"
          id="server"
          value={serverId}
          onChange={handleServerChange}
          isFetching={isAuthenticated && serversQuery.isPending}
        >
          <option value="" disabled>--Select Server--</option>
          {map(
            serversQuery.data,
            server => <option value={server.ClientIdentifier} key={server.ClientIdentifier}>{server.Name}</option>,
          )}
        </SelectSmall>
        <AnimateHeight height={isAuthenticated && serversQuery.isSuccess && !!serverId ? 'auto' : 0}>
          <div className="mb-2">Available Libraries</div>
          <div className="relative flex min-h-10 flex-col gap-y-2 rounded-lg bg-panel-input px-4 py-2">
            {(librariesQuery.isPending || changeLibraryPending) && (
              <div className="absolute inset-0 flex items-center justify-center text-panel-text-primary">
                <Icon path={mdiLoading} size={1} spin />
              </div>
            )}

            {(librariesQuery.isError || librariesQuery.data?.length === 0) && (
              <div className="flex justify-center">
                No libraries found!
              </div>
            )}

            {librariesQuery.isSuccess && librariesQuery.data.length > 0
              && map(
                librariesQuery.data,
                library => (
                  <Checkbox
                    justify
                    label={library.Title}
                    id={library.Key.toString()}
                    isChecked={newSettings.Plex.Libraries.includes(library.Key)}
                    onChange={handleLibraryChange}
                    key={library.Key}
                    className={cx(changeLibraryPending && 'pointer-events-none opacity-65')}
                  />
                ),
              )}
          </div>
        </AnimateHeight>
      </div>
    </SettingsSection>
  );
};

export default PlexSettings;
