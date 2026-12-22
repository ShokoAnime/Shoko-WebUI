import { useEffect, useRef, useState } from 'react';
import { Navigate, Route, createBrowserRouter, createRoutesFromElements } from 'react-router';
import { RouterProvider } from 'react-router/dom';
import * as Sentry from '@sentry/react';

import ErrorBoundary from '@/components/ErrorBoundary';
import ReleaseManagementSeriesDetail from '@/components/Utilities/ReleaseManagement/ReleaseManagementSeriesDetail';
import { getStoredTheme } from '@/core/localStorage';
import { useServerStatusQuery } from '@/core/react-query/init/queries';
import { useSettingsQuery } from '@/core/react-query/settings/queries';
import { clearSetupToken } from '@/core/slices/setupToken';
import { useDispatch, useSelector } from '@/core/store';
import { BodyVisibleContext } from '@/hooks/useBodyVisibleContext';
import AiringSchedule from '@/pages/airing-schedule/AiringSchedule';
import Collection from '@/pages/collection/Collection';
import Series from '@/pages/collection/Series';
import MetadataLinking from '@/pages/collection/series/MetadataLinking';
import SeriesCredits from '@/pages/collection/series/SeriesCredits';
import SeriesEpisodes from '@/pages/collection/series/SeriesEpisodes';
import SeriesFileSummary from '@/pages/collection/series/SeriesFileSummary';
import SeriesImages from '@/pages/collection/series/SeriesImages';
import SeriesOverview from '@/pages/collection/series/SeriesOverview';
import SeriesSeasons from '@/pages/collection/series/SeriesSeasons';
import SeriesTags from '@/pages/collection/series/SeriesTags';
import DashboardPage from '@/pages/dashboard/DashboardPage';
import Acknowledgement from '@/pages/firstrun/Acknowledgement';
import AniDBAccount from '@/pages/firstrun/AniDBAccount';
import DataCollection from '@/pages/firstrun/DataCollection';
import FirstRunPage from '@/pages/firstrun/FirstRunPage';
import LocalAccount from '@/pages/firstrun/LocalAccount';
import ManagedFolders from '@/pages/firstrun/ManagedFolders';
import MetadataSources from '@/pages/firstrun/MetadataSources';
import Plugins from '@/pages/firstrun/Plugins';
import StartServer from '@/pages/firstrun/StartServer';
import LoginPage from '@/pages/login/LoginPage';
import LogsPage from '@/pages/logs/LogsPage';
import MainPage from '@/pages/main/MainPage';
import PluginManagementPage from '@/pages/PluginManagementPage';
import SentryErrorBoundaryWrapper from '@/pages/SentryErrorBoundaryWrapper';
import PluginPageEmbed from '@/pages/settings/plugin/PluginPageEmbed';
import SettingsPage from '@/pages/settings/SettingsPage';
import AiringScheduleSettings from '@/pages/settings/tabs/AiringScheduleSettings';
import AniDBSettings from '@/pages/settings/tabs/AniDBSettings';
import ApiKeys from '@/pages/settings/tabs/ApiKeys';
import CollectionSettings from '@/pages/settings/tabs/CollectionSettings';
import GeneralSettings from '@/pages/settings/tabs/GeneralSettings';
import HashingSettings from '@/pages/settings/tabs/HashingSettings';
import ImportSettings from '@/pages/settings/tabs/ImportSettings';
import IntegrationsSettings from '@/pages/settings/tabs/IntegrationsSettings';
import MetadataSettings from '@/pages/settings/tabs/MetadataSettings';
import PluginConfigurationSettings from '@/pages/settings/tabs/PluginConfigurationSettings';
import PluginManagementSettings from '@/pages/settings/tabs/PluginManagementSettings';
import ReleaseManagementSettings from '@/pages/settings/tabs/ReleaseManagementSettings';
import ReleaseSettings from '@/pages/settings/tabs/ReleaseSettings';
import ScheduledActionsSettings from '@/pages/settings/tabs/ScheduledActionsSettings';
import UserManagementSettings from '@/pages/settings/tabs/UserManagementSettings';
import StatusPage from '@/pages/StatusPage';
import UnsupportedPage from '@/pages/unsupported/UnsupportedPage';
import DuplicateFilesLinkedTab from '@/pages/utilities/DuplicateFilesTabs/DuplicateFilesLinkedTab';
import DuplicateFilesUnrecognizedTab from '@/pages/utilities/DuplicateFilesTabs/DuplicateFilesUnrecognizedTab';
import FileSearch from '@/pages/utilities/FileSearch';
import LinkFilesWithProviders from '@/pages/utilities/LinkFilesWithProviders';
import MissingEpisodes from '@/pages/utilities/MissingEpisodes';
import ReleaseManagement from '@/pages/utilities/ReleaseManagement';
import Renamer from '@/pages/utilities/Renamer';
import SeriesWithoutFilesUtility from '@/pages/utilities/SeriesWithoutFilesUtility';
import IgnoredFilesTab from '@/pages/utilities/UnrecognizedUtilityTabs/IgnoredFilesTab';
import ManuallyLinkedTab from '@/pages/utilities/UnrecognizedUtilityTabs/ManuallyLinkedTab';
import UnrecognizedTab from '@/pages/utilities/UnrecognizedUtilityTabs/UnrecognizedTab';

import AuthenticatedRoute from './AuthenticatedRoute';

const sentryCreateBrowserRouter = Sentry.wrapCreateBrowserRouterV7(createBrowserRouter) as typeof createBrowserRouter;

const router = sentryCreateBrowserRouter(
  createRoutesFromElements(
    <Route path="/" errorElement={<ErrorBoundary />}>
      <Route index element={<Navigate to="/webui" replace />} />
      <Route path="index.html" element={<Navigate to="/webui" replace />} />
      <Route path="webui" element={<SentryErrorBoundaryWrapper />}>
        <Route path="index.html" element={<Navigate to="/webui" replace />} />
        <Route path="login" element={<LoginPage />} />
        <Route path="status" element={<StatusPage />} />
        <Route path="plugin-management" element={<PluginManagementPage />} />
        <Route path="firstrun" element={<FirstRunPage />}>
          <Route index element={<Navigate to="acknowledgement" replace />} />
          <Route path="acknowledgement" element={<Acknowledgement />} />
          <Route path="local-account" element={<LocalAccount />} />
          <Route path="anidb-account" element={<AniDBAccount />} />
          <Route path="metadata-sources" element={<MetadataSources />} />
          <Route path="plugins" element={<Plugins />} />
          <Route path="start-server" element={<StartServer />} />
          <Route path="managed-folders" element={<ManagedFolders />} />
          <Route path="data-collection" element={<DataCollection />} />
        </Route>
        <Route path="unsupported" element={<UnsupportedPage />} />
        <Route
          element={
            <AuthenticatedRoute>
              <MainPage />
            </AuthenticatedRoute>
          }
        >
          <Route index element={<Navigate to="dashboard" />} />
          <Route path="dashboard" element={<DashboardPage />} />
          <Route path="airing-schedule" element={<AiringSchedule />} />
          <Route path="utilities">
            <Route index element={<Navigate to="unrecognized" replace />} />
            <Route path="unrecognized" element={<Navigate to="files" replace />} />
            <Route path="unrecognized/files" element={<UnrecognizedTab />} />

            <Route path="unrecognized/manually-linked-files" element={<ManuallyLinkedTab />} />
            <Route path="unrecognized/ignored-files" element={<IgnoredFilesTab />} />
            <Route path="release-management/:seriesId" element={<ReleaseManagementSeriesDetail />} />
            <Route path="release-management" element={<ReleaseManagement />} />
            <Route path="duplicate-files" element={<Navigate to="linked" replace />} />
            <Route path="duplicate-files/linked" element={<DuplicateFilesLinkedTab />} />
            <Route path="duplicate-files/unrecognized" element={<DuplicateFilesUnrecognizedTab />} />
            <Route path="missing-episodes" element={<MissingEpisodes />} />
            <Route path="series-without-files" element={<SeriesWithoutFilesUtility />} />
            <Route path="file-search" element={<FileSearch />} />
            <Route path="renamer" element={<Renamer />} />
            <Route path="link-with-providers" element={<LinkFilesWithProviders />} />
          </Route>
          <Route path="log" element={<LogsPage />} />
          <Route path="collection">
            <Route index element={<Collection />} />
            <Route path="filter/:filterId" element={<Collection />} />
            <Route path="group/:groupId" element={<Collection />} />
            <Route path="group/:groupId/filter/:filterId" element={<Collection />} />
            <Route path="series/:seriesId" element={<Series />}>
              <Route index element={<Navigate to="overview" replace />} />
              <Route path="overview" element={<SeriesOverview />} />
              <Route path="episodes" element={<SeriesEpisodes />} />
              <Route path="seasons" element={<SeriesSeasons />} />
              <Route path="credits" element={<SeriesCredits />} />
              <Route path="images" element={<SeriesImages />} />
              <Route path="images/:imageType" element={<SeriesImages />} />
              <Route path="files" element={<SeriesFileSummary />} />
              <Route path="tags" element={<SeriesTags />} />
            </Route>
            <Route path="series/:seriesId/metadata-linking" element={<MetadataLinking />} />
          </Route>
          <Route path="settings" element={<SettingsPage />}>
            <Route index element={<Navigate to="general" replace />} />
            <Route path="general" element={<GeneralSettings />} />
            <Route path="import" element={<ImportSettings />} />
            <Route path="hashing" element={<HashingSettings />} />
            <Route path="releases" element={<ReleaseSettings />} />
            <Route path="anidb" element={<AniDBSettings />} />
            <Route path="metadata" element={<MetadataSettings />} />
            <Route path="airing-schedule" element={<AiringScheduleSettings />} />
            <Route path="collection" element={<CollectionSettings />} />
            <Route path="integrations" element={<IntegrationsSettings />} />
            <Route path="scheduled-actions" element={<ScheduledActionsSettings />} />
            <Route path="release-management" element={<ReleaseManagementSettings />} />
            <Route path="plugin-management">
              <Route index element={<Navigate to="installed" replace />} />
              <Route path=":section" element={<PluginManagementSettings />} />
            </Route>
            <Route path="user-management" element={<UserManagementSettings />} />
            <Route path="api-keys" element={<ApiKeys />} />
            <Route path="plugin/page/:pluginId/:pageId" element={<PluginPageEmbed />} />
            <Route path="plugin/config/:configId" element={<PluginConfigurationSettings />} />
          </Route>
        </Route>
      </Route>
    </Route>,
  ),
);

const Router = () => {
  const dispatch = useDispatch();
  const apikey = useSelector(state => state.apiSession.apikey);
  const webuiPreviewTheme = useSelector(state => state.misc.webuiPreviewTheme);

  // Settings rejects every apikey until the server has started, so it is not requested before then.
  const isServerStarted = useServerStatusQuery().data?.State === 'Started';
  const setupToken = useSelector(state => state.setupToken.token);
  const settingsQuery = useSettingsQuery(!!apikey && isServerStarted);
  const { theme } = settingsQuery.data.WebUI_Settings;
  const bodyRef = useRef<HTMLDivElement>(null);
  const [bodyVisible, setBodyVisible] = useState(false);

  // The setup token only counts in setup and failure mode; once the server has started, the user signs in.
  useEffect(() => {
    if (isServerStarted && setupToken) dispatch(clearSetupToken());
  }, [dispatch, isServerStarted, setupToken]);

  useEffect(() => {
    document.body.className = `${apikey === '' ? getStoredTheme() : (webuiPreviewTheme || theme)} theme-shoko-gray`;
    const timeoutId = setTimeout(() => {
      if (bodyRef.current) {
        bodyRef.current.style.visibility = 'initial';
        setBodyVisible(true);
      }
    }, 125);
    return () => {
      clearTimeout(timeoutId);
    };
  }, [apikey, theme, webuiPreviewTheme]);

  return (
    <div id="app-container" className="flex h-screen" ref={bodyRef}>
      <BodyVisibleContext.Provider value={bodyVisible}>
        <RouterProvider router={router} />
      </BodyVisibleContext.Provider>
    </div>
  );
};

export default Router;
