import { useState } from 'react';
import { useOutletContext } from 'react-router';
import { mdiLoading } from '@mdi/js';
import { Icon } from '@mdi/react';

import EditSeasonModal from '@/components/Collection/Tmdb/EditSeasonModal';
import SeasonSummary from '@/components/Collection/Tmdb/SeasonSummary';
import { useSeriesTmdbSeasonsQuery } from '@/core/react-query/series/queries';

import type { SeriesContextType } from '@/components/Collection/constants';

const SeriesSeasons = () => {
  const { series } = useOutletContext<SeriesContextType>();
  const [editingSeasonId, setEditingSeasonId] = useState<string | null>(null);

  const seasonsQuery = useSeriesTmdbSeasonsQuery(series.IDs.ID, { include: 'Images' });
  const seasons = seasonsQuery.data ?? [];

  return (
    <>
      <title>{`${series.Name} > Seasons | Shoko`}</title>
      <div className="flex w-full flex-col gap-y-4">
        <div className="flex h-24.5 items-center justify-between rounded-lg border border-panel-border bg-panel-background-transparent px-6 py-4">
          <div className="flex flex-wrap text-xl font-semibold">
            <span>Seasons</span>
            <span className="px-2">|</span>
            <span>
              <span className="pr-2 text-panel-text-important">
                {seasonsQuery.isSuccess ? seasons.length : '-'}
              </span>
              Entries Listed
            </span>
          </div>
        </div>

        {seasonsQuery.isPending && (
          <div className="flex items-center justify-center py-12 text-panel-text-primary">
            <Icon path={mdiLoading} spin size={4} />
          </div>
        )}

        {seasonsQuery.isError && (
          <div className="flex items-center justify-center py-12 text-lg font-semibold text-panel-text-danger">
            Seasons could not be loaded!
          </div>
        )}

        {seasonsQuery.isSuccess && seasons.length === 0 && (
          <div className="flex items-center justify-center py-12 font-semibold">
            No linked TMDB seasons found for this series.
          </div>
        )}

        {seasonsQuery.isSuccess && seasons.map(season => (
          <SeasonSummary
            key={season.ID}
            season={season}
            onEdit={() => setEditingSeasonId(season.ID)}
          />
        ))}
      </div>

      <EditSeasonModal
        seasonId={editingSeasonId}
        onClose={() => setEditingSeasonId(null)}
      />
    </>
  );
};

export default SeriesSeasons;
