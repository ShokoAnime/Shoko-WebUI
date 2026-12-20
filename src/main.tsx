import { useEffect } from 'react';
import { createRoot } from 'react-dom/client';
import { createRoutesFromChildren, matchRoutes, useLocation, useNavigationType } from 'react-router';
import * as Sentry from '@sentry/react';

import App from './core/app';
import reloadOnPreloadError, { isReloadPending } from './core/reloadOnPreloadError';
import { getUiVersion, isDebug } from './core/util';

import './css/main.css';
import './css/tailwind.css';

if (!isDebug()) {
  Sentry.init({
    dsn: 'https://3f1973bb1fd51855c342e5838a6d620f@o330862.ingest.us.sentry.io/1851857',
    environment: 'production',
    release: `shoko-webui@${getUiVersion()}`,
    beforeSend: event => (isReloadPending() ? null : event),
    ignoreErrors: [
      'mt().navigator.clipboard.write',
      /^Canceled$/,
      // Firefox rejecting history.replaceState from react-router's setSearchParams; unhandled inside the library
      /^The operation is insecure\.$/,
      // SignalR's own negotiate timeout aborting its fetch (Chrome wording); start failures are already handled in signalr.ts
      /^signal is aborted without reason$/,
    ],
    integrations: [
      Sentry.reactRouterV7BrowserTracingIntegration({
        useEffect,
        useLocation,
        useNavigationType,
        createRoutesFromChildren,
        matchRoutes,
      }),
      Sentry.replayIntegration({
        networkDetailAllowUrls: ['/api/v3/Init/Version'],
        maskAllText: true,
        blockAllMedia: false,
      }),
      Sentry.thirdPartyErrorFilterIntegration({
        filterKeys: ['shoko-webui'],
        behaviour: 'drop-error-if-contains-third-party-frames',
      }),
    ],
    tracesSampleRate: 0.1,
    replaysSessionSampleRate: 0,
    replaysOnErrorSampleRate: 1.0,
    // Keep the restrictive v10 baseline; v11 collects these categories by default.
    dataCollection: {
      userInfo: false,
      cookies: false,
      httpHeaders: {
        request: { deny: ['forwarded', '-ip', 'remote-', 'via', '-user'] },
        response: { deny: ['forwarded', '-ip', 'remote-', 'via', '-user'] },
      },
      httpBodies: [],
      urlQueryParams: { deny: ['forwarded', '-ip', 'remote-', 'via', '-user'] },
      genAI: { inputs: false, outputs: false },
      databaseQueryData: false,
      graphQL: { document: false, variables: false },
    },
  });
}

reloadOnPreloadError();

const container = document?.getElementById('app-root');

if (container !== null) {
  const root = createRoot(container);
  root.render(<App />);
}
