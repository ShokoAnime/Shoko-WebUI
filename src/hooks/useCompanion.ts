import { useSettingsQuery } from '@/core/react-query/settings/queries';
import { buildCompanionOpenFolderUrl, buildCompanionPlayUrl, looksLikePath } from '@/core/utilities/companion';

const useCompanion = () => {
  const { enabled, serverSubPath } = useSettingsQuery().data.WebUI_Settings.companion;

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
  };
};

export default useCompanion;
