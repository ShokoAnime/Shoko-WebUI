import { useSeriesUserDataQuery } from '@/core/react-query/series/queries';
import { formatDate } from '@/core/util';

// On the Watched line when the panel is wide enough, on a line of its own otherwise
const SeriesLastWatched = ({ inline, seriesId }: { inline?: boolean, seriesId: number }) => {
  const { data } = useSeriesUserDataQuery(seriesId);

  if (!data?.LastVideoPlayedAt) return null;

  const date = formatDate(data.LastVideoPlayedAt);

  if (inline) {
    return (
      <div className="hidden gap-x-1 2xl:flex" data-tooltip-id="tooltip" data-tooltip-content="Last Watched">
        <span>|</span>
        <span>{date}</span>
      </div>
    );
  }

  return (
    <div className="flex justify-between 2xl:hidden">
      <div className="font-semibold">Last Watched</div>
      <span>{date}</span>
    </div>
  );
};

export default SeriesLastWatched;
