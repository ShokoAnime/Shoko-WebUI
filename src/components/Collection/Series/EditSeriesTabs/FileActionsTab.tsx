import FileActionsTab from '@/components/Collection/FileActionsTab';
import {
  useRehashSeriesFilesMutation,
  useRelocateSeriesFilesMutation,
  useRescanSeriesFilesMutation,
} from '@/core/react-query/series/mutations';

type Props = {
  seriesId: number;
};

const SeriesFileActionsTab = ({ seriesId }: Props) => {
  const { mutate: rehashSeriesFiles } = useRehashSeriesFilesMutation(seriesId);
  const { mutate: rescanSeriesFiles } = useRescanSeriesFilesMutation(seriesId);
  const { mutate: relocateSeriesFiles } = useRelocateSeriesFilesMutation(seriesId);

  return (
    <FileActionsTab
      entityLabel="series"
      onRehash={rehashSeriesFiles}
      onRelocate={relocateSeriesFiles}
      onRescan={rescanSeriesFiles}
    />
  );
};

export default SeriesFileActionsTab;
