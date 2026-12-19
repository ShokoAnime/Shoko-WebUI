import { compact, keyBy, uniq } from 'lodash';

import { useEpisodeAniDBQueries } from '@/core/react-query/episode/queries';
import { useSeriesAniDBEpisodesQueries, useSeriesAniDBQueries } from '@/core/react-query/series/queries';

import type { SeriesAniDBEpisodesRequestType } from '@/core/react-query/series/types';
import type { ManualLinkType } from '@/core/types/utilities/link-files-with-providers';

// A release can point at any episode of a series, so nothing may be filtered out
const episodeParams: SeriesAniDBEpisodesRequestType = {
  pageSize: 0,
  includeHidden: 'true',
  includeMissing: 'true',
  includeUnaired: 'true',
};

/** Series and episode details for all links, requested per series instead of per episode. */
const useLinkSeriesData = (links: ManualLinkType[], enabled: boolean) => {
  const xrefs = enabled ? links.flatMap(link => link.release.CrossReferences) : [];
  const seriesIds = uniq(compact(xrefs.map(xref => xref.AnidbAnimeID)));
  // Without a series ID there is no list to find the episode in
  const loneEpisodeIds = uniq(xrefs.filter(xref => !xref.AnidbAnimeID).map(xref => xref.AnidbEpisodeID));

  const seriesQueries = useSeriesAniDBQueries(seriesIds);
  const episodeListQueries = useSeriesAniDBEpisodesQueries(seriesIds, episodeParams);
  const loneEpisodeQueries = useEpisodeAniDBQueries(loneEpisodeIds);

  const series = keyBy(compact(seriesQueries.map(query => query.data)), 'ID');
  const episodes = keyBy(
    compact([
      ...episodeListQueries.flatMap(query => query.data),
      ...loneEpisodeQueries.map(query => query.data),
    ]),
    'ID',
  );
  const isLoading = [...seriesQueries, ...episodeListQueries, ...loneEpisodeQueries].some(query => query.isLoading);

  return { episodes, isLoading, series };
};

export default useLinkSeriesData;
