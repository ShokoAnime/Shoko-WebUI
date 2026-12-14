import { useState } from 'react';
import type { MouseEvent } from 'react';
import AnimateHeight from 'react-animate-height';
import { Link, useLocation } from 'react-router';
import {
  mdiCalendarMonthOutline,
  mdiDownloadCircleOutline,
  mdiFileDocumentAlertOutline,
  mdiFileDocumentEditOutline,
  mdiFileDocumentMultipleOutline,
  mdiFileDocumentRemoveOutline,
  mdiFileQuestionOutline,
  mdiFileSearchOutline,
  mdiFormatListBulletedSquare,
  mdiGithub,
  mdiHelpCircleOutline,
  mdiLayersTripleOutline,
  mdiLoading,
  mdiTextBoxOutline,
  mdiTools,
  mdiViewDashboardEditOutline,
  mdiViewDashboardOutline,
  mdiWebOff,
  mdiWebSync,
} from '@mdi/js';
import { Icon } from '@mdi/react';
import cx from 'classnames';
import { startsWith } from 'lodash';
import semver from 'semver';
import { siDiscord } from 'simple-icons';

import DashboardSettingsModal from '@/components/Dashboard/DashboardSettingsModal';
import ServerUpdateModal from '@/components/Dashboard/ServerUpdateModal';
import WebUIUpdateModal from '@/components/Dashboard/WebUIUpdateModal';
import ActionsModal from '@/components/Dialogs/ActionsModal';
import Button from '@/components/Input/Button';
import ExternalLinkMenuItem from '@/components/Layout/ExternalLinkMenuItem';
import LinkMenuItem from '@/components/Layout/LinkMenuItem';
import MenuItem from '@/components/Layout/MenuItem';
import UserControls from '@/components/Layout/UserControls';
import ShokoIcon from '@/components/ShokoIcon';
import { useVersionQuery } from '@/core/react-query/init/queries';
import { useCheckNetworkConnectivityMutation } from '@/core/react-query/settings/mutations';
import { useSettingsQuery } from '@/core/react-query/settings/queries';
import { useServerUpdateCheckQuery, useWebuiUpdateCheckQuery } from '@/core/react-query/webui/queries';
import { useSelector } from '@/core/store';
import { getUiVersion, isDebug } from '@/core/util';
import useDocsUrl from '@/hooks/useDocsUrl';

import AniDBBanDetectionItem from './AniDBBanDetectionItem';

const TopNav = () => {
  const { pathname } = useLocation();

  const networkStatus = useSelector(state => state.mainpage.networkStatus);
  const banStatus = useSelector(state => state.mainpage.banStatus);
  const layoutEditMode = useSelector(state => state.mainpage.layoutEditMode);

  const { data: versionData } = useVersionQuery();
  const settingsQuery = useSettingsQuery();
  const webuiSettings = settingsQuery.data.WebUI_Settings;
  const isCompactHeader = webuiSettings.useCompactHeader;

  const serverUpdateCheckQuery = useServerUpdateCheckQuery(
    { channel: webuiSettings.serverUpdateChannel, force: false },
    settingsQuery.isSuccess,
  );
  const webuiUpdateCheckQuery = useWebuiUpdateCheckQuery(
    { channel: webuiSettings.updateChannel, force: false },
    !isDebug() && settingsQuery.isSuccess,
  );

  const updateCheckIsFetching = webuiUpdateCheckQuery.isFetching || serverUpdateCheckQuery.isFetching;

  const { isPending: isNetworkCheckPending, mutate: checkNetworkConnectivity } = useCheckNetworkConnectivityMutation();

  const docsUrl = useDocsUrl();

  const [showUtilitiesMenu, setShowUtilitiesMenu] = useState(false);
  const [showActionsModal, setShowActionsModal] = useState(false);
  const [showDashboardSettingsModal, setShowDashboardSettingsModal] = useState(false);
  const [showServerUpdateModal, setShowServerUpdateModal] = useState(false);
  const [showWebuiUpdateModal, setShowWebuiUpdateModal] = useState(false);

  const isOffline = !(networkStatus === 'Internet'
    || networkStatus === 'PartialInternet');

  const closeModalsAndSubmenus = (event?: MouseEvent<HTMLAnchorElement>, id?: string) => {
    if (layoutEditMode && event) {
      event.preventDefault();
      return;
    }
    setShowActionsModal(false);
    setShowDashboardSettingsModal(false);
    if (id !== 'utilities') setShowUtilitiesMenu(false);
  };

  return (
    <>
      <div
        className={cx(
          'z-100 flex flex-col bg-header-background font-semibold text-header-text drop-shadow-[0_2px_2px_rgba(0,0,0,0.25)] transition-opacity',
          layoutEditMode && 'pointer-events-none opacity-65',
        )}
      >
        {!isCompactHeader && (
          <div className="mx-auto flex w-full max-w-480 items-center justify-between px-6 py-2">
            <Link to="/webui/dashboard" className="flex items-center gap-x-3">
              <ShokoIcon className="size-20" />
              <span className="mt-1 text-2xl font-semibold text-header-text">Shoko</span>
            </Link>
            <UserControls onSettingsClick={closeModalsAndSubmenus} />
          </div>
        )}
        <div className="bg-topnav-background text-topnav-text">
          <div
            className={cx(
              'mx-auto flex w-full max-w-480 justify-between px-6 py-4',
              isCompactHeader && 'items-center',
            )}
          >
            <div className="flex gap-x-6">
              <LinkMenuItem
                icon={mdiViewDashboardOutline}
                onClick={closeModalsAndSubmenus}
                path="dashboard"
                text="Dashboard"
              />

              <LinkMenuItem
                icon={mdiLayersTripleOutline}
                onClick={closeModalsAndSubmenus}
                path="collection"
                text="Collection"
              />
              <LinkMenuItem
                icon={mdiCalendarMonthOutline}
                onClick={closeModalsAndSubmenus}
                path="airing-schedule"
                text="Schedule"
              />
              <MenuItem
                id="utilities"
                text="Utilities"
                icon={mdiTools}
                onClick={() => {
                  closeModalsAndSubmenus(undefined, 'utilities');
                  setShowUtilitiesMenu(prev => !prev);
                }}
                isHighlighted={showUtilitiesMenu || startsWith(pathname, '/webui/utilities/')}
              />
              <LinkMenuItem
                onClick={closeModalsAndSubmenus}
                icon={mdiTextBoxOutline}
                path="log"
                text="Log"
              />
              <MenuItem
                id="actions"
                text="Actions"
                icon={mdiFormatListBulletedSquare}
                onClick={() => {
                  closeModalsAndSubmenus();
                  setShowActionsModal(true);
                }}
                isHighlighted={showActionsModal}
              />
            </div>
            <div
              className={cx(
                'flex justify-end gap-6',
                isCompactHeader && 'items-center',
              )}
            >
              {pathname === '/webui/dashboard' && (
                <MenuItem
                  id="dashboard-settings"
                  text="Dashboard Settings"
                  icon={mdiViewDashboardEditOutline}
                  onClick={() => {
                    closeModalsAndSubmenus();
                    setShowDashboardSettingsModal(true);
                  }}
                  isHighlighted={layoutEditMode || showDashboardSettingsModal}
                  hideText={isCompactHeader}
                />
              )}
              {updateCheckIsFetching && (
                <div
                  className="flex items-center"
                  data-tooltip-id="tooltip"
                  data-tooltip-content="Checking for updates"
                  data-tooltip-place="bottom"
                >
                  <Icon path={mdiLoading} size={1} spin className="text-topnav-text-primary" />
                </div>
              )}
              {!updateCheckIsFetching && serverUpdateCheckQuery.isSuccess
                && semver.gt(serverUpdateCheckQuery.data.Version, versionData?.Server.Version ?? '999.999.999') && (
                <Button
                  className="relative"
                  onClick={() => setShowServerUpdateModal(true)}
                  tooltip="Server Update Available"
                  tooltipPlace="bottom"
                >
                  <Icon path={mdiDownloadCircleOutline} size={1} className="text-header-text-important" />
                  <span className="absolute -right-0.5 -bottom-1 bg-topnav-background px-0.5 text-[8px] leading-none font-bold text-header-text-important">
                    SRV
                  </span>
                </Button>
              )}
              {!updateCheckIsFetching && webuiUpdateCheckQuery.isSuccess
                && semver.gt(webuiUpdateCheckQuery.data.Version, getUiVersion()) && (
                <Button
                  className="relative"
                  onClick={() => setShowWebuiUpdateModal(true)}
                  tooltip="WebUI Update Available"
                  tooltipPlace="bottom"
                >
                  <Icon path={mdiDownloadCircleOutline} size={1} className="text-header-text-important" />
                  <span className="absolute -right-0.5 -bottom-1 bg-topnav-background px-0.5 text-[8px] leading-none font-bold text-header-text-important">
                    WEB
                  </span>
                </Button>
              )}
              {isOffline && (
                <Button
                  onClick={() => checkNetworkConnectivity()}
                  tooltip={isNetworkCheckPending ? 'Checking internet connection' : 'No Internet Connection'}
                  tooltipPlace="bottom"
                >
                  {isNetworkCheckPending
                    ? (
                      <Icon
                        path={mdiWebSync}
                        size={1}
                        className="text-panel-text-primary"
                        spin
                      />
                    )
                    : (
                      <Icon
                        path={mdiWebOff}
                        size={1}
                        className="text-topnav-icon-warning"
                      />
                    )}
                </Button>
              )}
              <AniDBBanDetectionItem type="HTTP" banStatus={banStatus.http} />
              <AniDBBanDetectionItem type="UDP" banStatus={banStatus.udp} />
              {isCompactHeader
                ? <UserControls onSettingsClick={closeModalsAndSubmenus} />
                : (
                  <div className="flex items-center gap-x-5">
                    <ExternalLinkMenuItem url="https://discord.gg/vpeHDsg" icon={siDiscord.path} name="Discord" />
                    <ExternalLinkMenuItem url={docsUrl} icon={mdiHelpCircleOutline} name="Docs" />
                    <ExternalLinkMenuItem url="https://github.com/ShokoAnime" icon={mdiGithub} name="GitHub" />
                  </div>
                )}
            </div>
          </div>
        </div>
        <AnimateHeight
          height={showUtilitiesMenu ? 'auto' : 0}
          className="border-t border-topnav-border bg-topnav-background"
        >
          <div className="mx-auto flex w-full max-w-480 flex-wrap gap-x-6 gap-y-4 px-6 py-4 text-sm">
            <LinkMenuItem
              icon={mdiFileQuestionOutline}
              onClick={closeModalsAndSubmenus}
              path="utilities/unrecognized"
              text="Unrecognized Files"
            />
            <LinkMenuItem
              icon={mdiFileDocumentMultipleOutline}
              onClick={closeModalsAndSubmenus}
              path="utilities/release-management"
              text="Release Management"
            />
            <LinkMenuItem
              icon={mdiFileDocumentAlertOutline}
              onClick={closeModalsAndSubmenus}
              path="utilities/series-without-files"
              text="Series Without Files"
            />
            <LinkMenuItem
              icon={mdiFileSearchOutline}
              onClick={closeModalsAndSubmenus}
              path="utilities/file-search"
              text="File Search"
            />
            <LinkMenuItem
              icon={mdiFileDocumentEditOutline}
              onClick={closeModalsAndSubmenus}
              path="utilities/renamer"
              text="Relocate Files"
            />
            <LinkMenuItem
              icon={mdiFileDocumentMultipleOutline}
              onClick={closeModalsAndSubmenus}
              path="utilities/duplicate-files"
              text="Duplicate Files"
            />
            <LinkMenuItem
              icon={mdiFileDocumentRemoveOutline}
              onClick={closeModalsAndSubmenus}
              path="utilities/missing-episodes"
              text="Missing Episodes"
            />
          </div>
        </AnimateHeight>
      </div>

      <ActionsModal show={showActionsModal} onClose={() => setShowActionsModal(false)} />
      <DashboardSettingsModal show={showDashboardSettingsModal} onClose={() => setShowDashboardSettingsModal(false)} />
      <ServerUpdateModal onClose={() => setShowServerUpdateModal(false)} show={showServerUpdateModal} />
      <WebUIUpdateModal onClose={() => setShowWebuiUpdateModal(false)} show={showWebuiUpdateModal} />
    </>
  );
};

export default TopNav;
