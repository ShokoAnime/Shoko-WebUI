import { useSyncExternalStore } from 'react';

import {
  type CompanionSettingsType,
  DEFAULT_COMPANION_SETTINGS,
  getCompanionSettings,
  setCompanionSettings,
  subscribeCompanionSettings,
} from '@/core/localStorage';
import { useCurrentUserQuery } from '@/core/react-query/user/queries';
import { buildCompanionOpenFolderUrl, buildCompanionPlayUrl, looksLikePath } from '@/core/utilities/companion';

const useCompanion = () => {
  const userId = useCurrentUserQuery().data?.ID;
  const settings = useSyncExternalStore(
    subscribeCompanionSettings,
    () => (userId !== undefined ? getCompanionSettings(userId) : DEFAULT_COMPANION_SETTINGS),
  );
  const { enabled, serverSubPath } = settings;

  const updateCompanionSettings = (partial: Partial<CompanionSettingsType>) => {
    if (userId === undefined) return;
    setCompanionSettings(userId, { ...getCompanionSettings(userId), ...partial });
  };

  const playSeries = (shokoSeriesId: number) => {
    window.location.href = buildCompanionPlayUrl(`s${shokoSeriesId}`, serverSubPath);
  };

  const playEpisode = (anidbEpisodeId: number) => {
    window.location.href = buildCompanionPlayUrl(`e${anidbEpisodeId}`, serverSubPath);
  };

  const openFolder = (path: string) => {
    if (!looksLikePath(path)) return;
    window.location.href = buildCompanionOpenFolderUrl(path, serverSubPath);
  };

  return {
    enabled,
    openFolder,
    playEpisode,
    playSeries,
    serverSubPath,
    updateCompanionSettings,
    userReady: userId !== undefined,
  };
};

export default useCompanion;
