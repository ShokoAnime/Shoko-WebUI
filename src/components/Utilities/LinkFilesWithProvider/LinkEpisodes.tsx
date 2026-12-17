import type { MouseEvent } from 'react';

import { getAnidbEpisodeLink } from '@/core/util';
import { getEpisodePrefix } from '@/core/utilities/getEpisodePrefix';

import type { AniDBEpisodeType } from '@/core/types/api/episode';
import type { ReleaseCrossReferenceType } from '@/core/types/api/file';
import type { AniDBSeriesType } from '@/core/types/api/series';

type Props = {
  xrefs: ReleaseCrossReferenceType[];
  series: Record<number, AniDBSeriesType | undefined>;
  episodes: Record<number, AniDBEpisodeType | undefined>;
  isLoading: boolean;
};

const stopPropagation = (event: MouseEvent<HTMLAnchorElement>) => {
  event.stopPropagation();
};

const formatNumber = (episode?: AniDBEpisodeType) => {
  if (!episode) return '??';
  const number = episode.Type === 'Episode'
    ? episode.EpisodeNumber.toString().padStart(2, '0')
    : episode.EpisodeNumber.toString();
  return `${getEpisodePrefix(episode.Type)}${number}`;
};

const formatRange = (
  { PercentageEnd, PercentageStart }: ReleaseCrossReferenceType,
) => (PercentageStart !== 0 || PercentageEnd !== 100 ? ` (${PercentageStart}-${PercentageEnd}%)` : '');

/** All episodes of one file on a single line, with series names in the tooltip. */
const LinkEpisodes = ({ episodes, isLoading, series, xrefs }: Props) => {
  const unknownTitle = isLoading ? 'Loading...' : '<unknown>';
  const tooltip = xrefs.map((xref) => {
    const episode = episodes[xref.AnidbEpisodeID];
    const seriesTitle = series[xref.AnidbAnimeID ?? 0]?.Title;
    const title = `${formatNumber(episode)} - ${episode?.Title ?? unknownTitle}${formatRange(xref)}`;
    return seriesTitle ? `${seriesTitle}: ${title}` : title;
  }).join(', ');

  return (
    <div className="truncate" data-tooltip-id="tooltip" data-tooltip-content={tooltip}>
      {xrefs.map((xref, index) => (
        <span key={`${xref.AnidbEpisodeID}-${xref.AnidbAnimeID}-${xref.PercentageStart}-${xref.PercentageEnd}`}>
          {index > 0 && <span>{' / '}</span>}
          <a
            className="font-semibold text-panel-text-important"
            href={getAnidbEpisodeLink(xref.AnidbEpisodeID)}
            onClick={stopPropagation}
            target="_blank"
            rel="noreferrer noopener"
            tabIndex={-1}
          >
            {`${formatNumber(episodes[xref.AnidbEpisodeID])}${formatRange(xref)}`}
          </a>
          <span>{` ${episodes[xref.AnidbEpisodeID]?.Title ?? unknownTitle}`}</span>
        </span>
      ))}
    </div>
  );
};

export default LinkEpisodes;
