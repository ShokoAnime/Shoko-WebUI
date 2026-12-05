import { useEffect, useLayoutEffect, useRef } from 'react';
import type { RefObject } from 'react';
import { Outlet, useLocation } from 'react-router';
import * as Sentry from '@sentry/react';
import semver from 'semver';

import ErrorBoundary from '@/components/ErrorBoundary';
import { useServerStatusQuery, useVersionQuery } from '@/core/react-query/init/queries';
import toast from '@/core/toast';
import { getMinimumServerVersion, isDebug } from '@/core/util';
import useNavigateVoid from '@/hooks/useNavigateVoid';

const RECOVERY_THROTTLE_MS = 5000;

// Works around a documented React limitation, not specific to any React version: React doesn't support
// something outside its control (a browser extension, a third-party script) mutating a DOM node it manages —
// see https://react.dev/learn/manipulating-the-dom-with-refs ("Avoid changing DOM nodes managed by React") and
// https://github.com/facebook/react/issues/17256 (still open; a Chrome extension causes this exact error) — a
// later commit's removeChild/insertBefore then targets a node that's already gone. Page translators do the same to
// bare text nodes, so wrap text that React swaps out in its own element. We can't cover every outside mutation (seen
// on screens with frequent re-renders, e.g. /webui/collection/filter/live), so we recover instead of showing the crash
// page.
// Chrome and Firefox word the message differently ("Failed to execute 'insertBefore' on 'Node': …" vs
// "Node.insertBefore: …"), so match the part they share.
const isRecoverableDomRaceError = (error: unknown): error is Error =>
  error instanceof Error
  && error.name === 'NotFoundError'
  && error.message.includes('not a child of this node');

// Deferred because each page's toast container is inside this boundary: raised during the recovery itself, the toast
// can land in the container being torn down and vanish with it.
const warnAboutRecovery = () => {
  setTimeout(() => {
    toast.warning(
      'The page had to be reset',
      'A page translator or browser extension may have caused this. Anything unsaved may be lost.',
      { autoClose: 10000, toastId: 'dom-race-recovery' },
    );
  });
};

type RaceRecoveryFallbackProps = {
  error?: Error;
  lastAutoRecoveredAtRef: RefObject<number>;
  resetError: () => void;
};

const RaceRecoveryFallback = ({ error, lastAutoRecoveredAtRef, resetError }: RaceRecoveryFallbackProps) => {
  const recoveryRef = lastAutoRecoveredAtRef;
  // The recovery verdict controls this render's output (null vs the crash page), so the throttle
  // check against wall-clock time must happen during render.
  // oxlint-disable-next-line react/purity -- Date.now() is intentional: it feeds the render-time recovery verdict
  const now = Date.now();
  const canAutoRecover = isRecoverableDomRaceError(error)
    // oxlint-disable-next-line react/refs -- the throttle verdict reads the shared recovery timestamp during render
    && (now - recoveryRef.current > RECOVERY_THROTTLE_MS);

  useLayoutEffect(() => {
    if (!canAutoRecover) return;
    recoveryRef.current = Date.now();
    resetError();
    warnAboutRecovery();
  }, [canAutoRecover, recoveryRef, resetError]);

  if (canAutoRecover) return null;

  return <ErrorBoundary error={error} resetError={resetError} />;
};

const SentryErrorBoundaryWrapper = () => {
  const { pathname } = useLocation();
  const navigate = useNavigateVoid();
  const versionQuery = useVersionQuery();
  const serverStatusQuery = useServerStatusQuery();
  const lastAutoRecoveredAtRef = useRef(0);

  useEffect(() => {
    Sentry.setTag('server_release', versionQuery.data?.Server?.Version ?? 'Unknown');
  }, [versionQuery.data]);

  // Init/Version errors are expected while the server is still starting, so only judge it once it is up
  // (or waiting for first-run setup).
  const serverState = serverStatusQuery.data?.State;
  const isVersionUnreadable = (serverState === 'Started' || serverState === 'Waiting')
    && !versionQuery.isPending
    && !versionQuery.data?.Server?.Version;

  useEffect(() => {
    if (isDebug()) return;

    // A server whose version we can't read can't be checked against the minimum, so treat it as unsupported.
    if (isVersionUnreadable) {
      if (pathname !== '/webui/unsupported') navigate('/webui/unsupported');
      return;
    }

    const server = versionQuery.data?.Server;
    if (!server || server.ReleaseChannel === 'Debug') return;

    const isServerSupported = semver.gte(server.Version, getMinimumServerVersion());

    if (!isServerSupported) {
      navigate('/webui/unsupported');
    } else if (pathname === '/webui/unsupported') {
      navigate('/webui');
    }
  }, [isVersionUnreadable, navigate, pathname, versionQuery.data]);

  return (
    <Sentry.ErrorBoundary
      // oxlint-disable-next-line typescript/unbound-method -- Not our code, so we cannot fix it
      fallback={({ error, resetError }) => (
        <RaceRecoveryFallback
          error={error as Error}
          lastAutoRecoveredAtRef={lastAutoRecoveredAtRef}
          resetError={resetError}
        />
      )}
    >
      <Outlet />
    </Sentry.ErrorBoundary>
  );
};

export default SentryErrorBoundaryWrapper;
