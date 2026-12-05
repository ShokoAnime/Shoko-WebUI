import path from 'path';
import { writeFile } from 'fs/promises';
import childProcess from 'child_process';
import pkg from './package.json' with { type: 'json' };

import { defineConfig } from 'vite';
import { sentryVitePlugin } from '@sentry/vite-plugin';
import react, { reactCompilerPreset } from '@vitejs/plugin-react';
import babel from '@rolldown/plugin-babel';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig(async () => {
  const isDebug = process.env.NODE_ENV !== 'production';
  const version = await setupEnv(isDebug);

  let proxy = {};
  try {
    proxy = await import('./proxy.config.js');
  } catch {}

  let sentryPlugin;
  if (process.env.SENTRY_AUTH_TOKEN) {
    sentryPlugin = sentryVitePlugin({
      authToken: process.env.SENTRY_AUTH_TOKEN,
      org: 'shoko-anime',
      project: 'shoko-webui',
      applicationKey: 'shoko-webui',
      release: {
        name: isDebug ? 'dev' : `shoko-webui@${version}`,
      },
      sourcemaps: {
        assets: './dist/assets/*.js?(.map)',
      },
      reactComponentAnnotation: { enabled: true },
    });
  }

  return {
    server: {
      open: "/webui/",
      port: 3000,
      proxy,
    },
    resolve: {
      alias: [
        { find: '@', replacement: path.resolve(import.meta.dirname, 'src') },
      ],
    },
    build: {
      sourcemap: 'hidden',
      chunkSizeWarningLimit: 2000,
      rolldownOptions: {
        output: {
          codeSplitting: {
            groups: [
              {
                name: 'vendor',
                // Monaco stays out so it is only downloaded when a code editor is opened.
                test: id => id.includes('node_modules') && !id.includes('monaco'),
              },
            ]
          }
        }
      }
    },
    plugins: [
      react(),
      babel({
        presets: [reactCompilerPreset()]
      }),
      sentryPlugin,
      tailwindcss()
    ],
    base: "/webui/"
  };
});

async function setupEnv(isDebug) {
  const gitHash = childProcess.execSync("git log --pretty=format:'%h' -n 1").toString().replace(/["']/g, '');
  const appVersion = pkg.version;
  const minimumServerVersion = '6.0.0-dev.520';

  process.env.VITE_GITHASH = gitHash;
  process.env.VITE_APPVERSION = appVersion;
  process.env.VITE_MIN_SERVER_VERSION = minimumServerVersion;

  const output = JSON.stringify({
    git: gitHash,
    package: appVersion,
    minimumServerVersion: minimumServerVersion,
    debug: isDebug
  }, null, '  ');
  await writeFile('./public/version.json', output, 'utf8');

  return appVersion;
}
