import { groupBy, sortBy } from 'lodash';

import type { AniDBEpisodeType, EpisodeTypeValues } from '@/core/types/api/episode';
import type { AniDBSeriesType } from '@/core/types/api/series';
import type { ManualLinkType } from '@/core/types/utilities/link-files-with-providers';

type SeriesDict = Record<number, Pick<AniDBSeriesType, 'AirDate' | 'Title'> | undefined>;
type EpisodeDict = Record<number, Pick<AniDBEpisodeType, 'EpisodeNumber' | 'Type'> | undefined>;

export type LinkGroupItemType =
  | { kind: 'header', key: string, title: string, year?: string, count: number }
  | { kind: 'row', link: ManualLinkType };

const UNLINKED_KEY = 'unlinked';
const UNKNOWN_SERIES_KEY = 'unknown-series';

const episodeTypeOrder: EpisodeTypeValues[] = [
  'Episode',
  'Special',
  'Credits',
  'Trailer',
  'Parody',
  'Other',
  'Unknown',
];

// A file spanning several series is listed once, under the first one
const getSeriesId = (link: ManualLinkType) =>
  link.release.CrossReferences.find(xref => xref.AnidbAnimeID)?.AnidbAnimeID;

const getGroupKey = (link: ManualLinkType) => {
  if (!link.release.CrossReferences.length) return UNLINKED_KEY;
  return getSeriesId(link)?.toString() ?? UNKNOWN_SERIES_KEY;
};

// Sorts by the file's earliest episode within the series it is listed under; episodes not loaded yet go last
const getEpisodePosition = (link: ManualLinkType, episodes: EpisodeDict) => {
  const seriesId = getSeriesId(link);
  const [first] = sortBy(
    link.release.CrossReferences
      .filter(xref => xref.AnidbAnimeID === seriesId)
      .flatMap(xref => episodes[xref.AnidbEpisodeID] ?? []),
    [episode => episodeTypeOrder.indexOf(episode.Type), 'EpisodeNumber'],
  );

  return {
    number: first?.EpisodeNumber ?? 0,
    type: first ? episodeTypeOrder.indexOf(first.Type) : episodeTypeOrder.length,
  };
};

/** `links` must be in filename order, which is kept wherever the episodes don't decide. */
const groupLinksBySeries = (
  links: ManualLinkType[],
  series: SeriesDict,
  episodes: EpisodeDict,
): LinkGroupItemType[] => {
  const groups = Object.entries(groupBy(links, getGroupKey)).map(([key, groupLinks]) => {
    if (key === UNLINKED_KEY) return { key, rank: 0, title: 'Not linked yet', links: groupLinks };
    if (key === UNKNOWN_SERIES_KEY) return { key, rank: 1, title: 'Unknown series', links: groupLinks };

    const details = series[Number(key)];
    return {
      key,
      rank: 2,
      title: details?.Title ?? `AniDB ${key}`,
      year: details?.AirDate?.slice(0, 4),
      links: sortBy(groupLinks, [
        link => getEpisodePosition(link, episodes).type,
        link => getEpisodePosition(link, episodes).number,
      ]),
    };
  });

  return sortBy(groups, ['rank', group => group.title.toLowerCase()]).flatMap(
    ({ key, links: groupLinks, title, year }) => [
      { kind: 'header' as const, key, title, year, count: groupLinks.length },
      ...groupLinks.map(link => ({ kind: 'row' as const, link })),
    ],
  );
};

/**
 * Re-applies an earlier arrangement to the current links: rows keep their place, removed files drop out, and headers are
 * recounted.
 */
export const refreshLinkItems = (
  items: LinkGroupItemType[],
  links: Record<number, ManualLinkType>,
): LinkGroupItemType[] => {
  const result: LinkGroupItemType[] = [];
  let header: Extract<LinkGroupItemType, { kind: 'header' }> | undefined;

  for (const item of items) {
    if (item.kind === 'header') {
      header = { ...item, count: 0 };
    } else if (links[item.link.id]) {
      // Added with its first remaining row, so a group left empty gets no header
      if (header) {
        if (header.count === 0) result.push(header);
        header.count += 1;
      }
      result.push({ kind: 'row', link: links[item.link.id] });
    }
  }

  return result;
};

export default groupLinksBySeries;
