import { useState } from 'react';
import { useRouteError } from 'react-router';
import { mdiLoading } from '@mdi/js';
import { Icon } from '@mdi/react';

import ShokoMascot from '@/../images/shoko_mascot.png';
import Button from '@/components/Input/Button';
import ToastContainer from '@/components/ToastContainer';
import Events from '@/core/events';
import { useVersionQuery } from '@/core/react-query/init/queries';
import { useUpdateWebuiMutation } from '@/core/react-query/webui/mutations';
import { isReloadPending } from '@/core/reloadOnPreloadError';
import { useDispatch } from '@/core/store';
import useNavigateVoid from '@/hooks/useNavigateVoid';

type RouteError = {
  data: string;
  status: number;
  statusText: string;
  error: Error;
};

const ErrorBoundary = ({ error, resetError }: { error?: Error, resetError?: () => void }) => {
  const dispatch = useDispatch();
  const routeError = useRouteError() as RouteError;
  const navigate = useNavigateVoid();

  const versionQuery = useVersionQuery();
  const { isPending: isUpdateWebuiPending, mutate: updateWebui } = useUpdateWebuiMutation();

  const [updateChannel, setUpdateChannel] = useState<'Stable' | 'Dev'>('Stable');

  const handleLogout = () => {
    dispatch({ type: Events.AUTH_LOGOUT });
    if (resetError) resetError();
  };

  const handleWebUiUpdate = (channel: 'Stable' | 'Dev') => {
    setUpdateChannel(channel);
    updateWebui(channel, {
      onSuccess: () => {
        dispatch({ type: Events.AUTH_LOGOUT });
        window.location.reload();
      },
    });
  };

  const handleStableWebUiUpdate = () => handleWebUiUpdate('Stable');
  const handleDevWebUiUpdate = () => handleWebUiUpdate('Dev');

  console.error(error, routeError);

  // A failed chunk load gets here before the reload that fixes it has happened.
  if (isReloadPending()) {
    return (
      <div className="flex grow items-center justify-center text-panel-text-primary">
        <Icon path={mdiLoading} size={4} spin />
      </div>
    );
  }

  return (
    <>
      <title>Error! | Shoko</title>
      <ToastContainer toastPosition="bottom-right" />
      <div className="relative flex grow items-center justify-center overflow-hidden p-6">
        <div className="z-20 flex h-full max-w-225.75 flex-col items-center justify-center gap-y-4 overflow-y-auto md:gap-y-6">
          <div className="text-4xl text-panel-text md:text-5xl">Congratulations!</div>
          <div className="text-2xl text-panel-text md:text-2xl">You Broke The Web UI!</div>
          <pre className="flex max-h-100 max-w-full flex-col overflow-y-auto rounded-lg border border-panel-border bg-panel-input p-4 whitespace-pre-wrap md:p-6">
            {routeError?.status === 404
              ? (
                <>
                  {routeError.error.message}
                  <br />
                  <br />
                  Check the URL and try again.
                </>
              )
              : (
                <>
                  The information below is absolutely (maybe) useless!
                  <br />
                  <br />
                  {error ? `${error.message}\n${error.stack}` : routeError.data}
                </>
              )}
          </pre>
          {routeError?.status === 404
            ? (
              <Button
                onClick={() => navigate('/webui', { replace: true })}
                className="px-4 py-2 drop-shadow-md"
                buttonType="primary"
              >
                Go back home
              </Button>
            )
            : (
              <>
                <div className="flex flex-col gap-y-4">
                  <div>Lets get you back into the Web UI.</div>
                  <div>
                    If you are seeing this page after updating, select&nbsp;
                    <span className="font-semibold text-panel-text-important">Force Update to Stable Web UI</span>
                    , otherwise select&nbsp;
                    <span className="font-semibold text-panel-text-important">Logout of Web UI</span>
                    &nbsp;to clear local storage.
                  </div>
                  <div>
                    Still need help? Hop on our&nbsp;
                    <a
                      href="https://discord.gg/vpeHDsg"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-semibold text-panel-text-primary"
                    >
                      Discord
                    </a>
                    &nbsp;server and provide the above error.
                  </div>
                </div>
                <div className="flex flex-col gap-y-2 md:flex-row md:gap-x-4">
                  <Button
                    onClick={handleStableWebUiUpdate}
                    className="px-4 py-2 drop-shadow-md"
                    buttonType="primary"
                    loading={updateChannel === 'Stable' && isUpdateWebuiPending}
                  >
                    Force update to Stable Web UI
                  </Button>

                  {versionQuery.data?.Server.ReleaseChannel !== 'Stable' && (
                    <Button
                      onClick={handleDevWebUiUpdate}
                      className="px-4 py-2 drop-shadow-md"
                      buttonType="primary"
                      loading={updateChannel === 'Dev' && isUpdateWebuiPending}
                    >
                      Force update to Dev Web UI
                    </Button>
                  )}

                  <Button
                    onClick={handleLogout}
                    className="px-4 py-2 drop-shadow-md"
                    buttonType="primary"
                  >
                    Logout of Web UI
                  </Button>
                </div>
              </>
            )}
        </div>

        <img
          src={ShokoMascot}
          alt="mascot"
          className="absolute -right-36 -bottom-40 z-10 opacity-30"
        />
      </div>
    </>
  );
};

export default ErrorBoundary;
