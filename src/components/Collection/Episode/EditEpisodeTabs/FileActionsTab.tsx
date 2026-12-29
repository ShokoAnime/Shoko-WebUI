import FileActionsTab from '@/components/Collection/FileActionsTab';
import {
  useRehashEpisodeFilesMutation,
  useRelocateEpisodeFilesMutation,
  useRescanEpisodeFilesMutation,
} from '@/core/react-query/episode/mutations';
import { useSettingsQuery } from '@/core/react-query/settings/queries';

type Props = {
  episodeId: number;
};

const EpisodeFileActionsTab = ({ episodeId }: Props) => {
  const { Renamer } = useSettingsQuery().data.Plugins;
  const { mutate: rescanEpisodeFiles } = useRescanEpisodeFilesMutation(episodeId);
  const { mutate: rehashEpisodeFiles } = useRehashEpisodeFilesMutation(episodeId);
  const { mutate: relocateEpisodeFiles } = useRelocateEpisodeFilesMutation(episodeId);

  return (
    <FileActionsTab
      entityLabel="episode"
      onRehash={rehashEpisodeFiles}
      onRelocate={() =>
        relocateEpisodeFiles({
          move: Renamer.MoveOnImport,
          rename: Renamer.RenameOnImport,
          allowRelocationInsideDestination: Renamer.AllowRelocationInsideDestinationOnImport,
        })}
      onRescan={rescanEpisodeFiles}
    />
  );
};

export default EpisodeFileActionsTab;
