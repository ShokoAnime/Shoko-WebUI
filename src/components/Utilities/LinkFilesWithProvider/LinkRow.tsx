import type { KeyboardEvent, MouseEvent } from 'react';
import cx from 'classnames';

import { formatReleaseSource, getProviderDisplayName, isUserEdited } from '@/core/utilities/releaseInfoHelpers';

import LinkEpisodes from './LinkEpisodes';
import LinkFileName from './LinkFileName';
import LinkStatusIcon from './LinkStatusIcon';
import linkTableColumns, { wideScreenOnly } from './linkTableColumns';

import type { AniDBEpisodeType } from '@/core/types/api/episode';
import type { AniDBSeriesType } from '@/core/types/api/series';
import type { WebUISettingsType } from '@/core/types/api/settings';
import type { ManualLinkType } from '@/core/types/utilities/link-files-with-providers';

type Props = {
  link: ManualLinkType;
  order: WebUISettingsType['linkWithProviders']['order'];
  series: Record<number, AniDBSeriesType | undefined>;
  episodes: Record<number, AniDBEpisodeType | undefined>;
  isLoading: boolean;
  selected: boolean;
  striped: boolean;
  toggleSelect: (event: KeyboardEvent<HTMLDivElement> | MouseEvent<HTMLDivElement>) => void;
};

const busyStates = new Set(['searching', 'submitting', 'fetching']);

const formatFlag = (value?: boolean) => {
  if (value == null) return '—';
  return value ? 'Yes' : 'No';
};

const getRowBackground = ({ release }: ManualLinkType, selected: boolean, striped: boolean) => {
  if (release.IsCorrupted) return 'bg-panel-text-danger/25';
  if (release.IsDeprecated) return 'bg-panel-text-warning/20';
  if (selected) return 'bg-panel-background-selected-row';
  return striped ? 'bg-panel-background-alt' : 'bg-panel-background';
};

const LinkRow = ({ episodes, isLoading, link, order, selected, series, striped, toggleSelect }: Props) => {
  const { release, state } = link;
  const seriesId = release.CrossReferences.find(xref => xref.AnidbAnimeID)?.AnidbAnimeID;
  const details = series[seriesId ?? 0];
  const providerName = getProviderDisplayName(release.ProviderName);
  const provider = providerName && isUserEdited(release.ProviderName) ? `${providerName} (edited)` : providerName;

  const handleSelect = (event: KeyboardEvent<HTMLDivElement> | MouseEvent<HTMLDivElement>) => {
    if (busyStates.has(state)) return;
    toggleSelect(event);
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.code === 'Space') {
      event.preventDefault();
      handleSelect(event);
    }
  };

  const handleMouseDown = (event: MouseEvent<HTMLDivElement>) => {
    // No native text selection while shift-selecting a range
    if (event.shiftKey) event.preventDefault();
  };

  return (
    <div
      className={cx(
        'cursor-pointer border-b border-panel-border py-1.5 text-sm whitespace-nowrap focus:outline-none focus-visible:outline-1 focus-visible:-outline-offset-1 focus-visible:outline-panel-text',
        linkTableColumns[order],
        getRowBackground(link, selected, striped),
        // Highlighted rows keep their colour, so selection has to show around them
        selected && (release.IsCorrupted || release.IsDeprecated)
          && 'shadow-[inset_0_0_0_2px_var(--panel-text-primary)]',
        selected && !release.IsCorrupted && !release.IsDeprecated && 'shadow-[inset_3px_0_0_var(--panel-text-primary)]',
        busyStates.has(state) && 'animate-pulse cursor-wait',
      )}
      onMouseDown={handleMouseDown}
      onClick={handleSelect}
      onKeyDown={handleKeyDown}
      tabIndex={0}
      role="button"
    >
      <LinkStatusIcon state={state} />
      <LinkFileName file={link.file} />
      <span className="truncate">{release.Group?.Name ?? 'Unknown'}</span>
      {order === 'filename' && <span className="truncate">{details?.Title ?? '—'}</span>}
      {order === 'filename' && <span>{details?.AirDate?.slice(0, 4) ?? '—'}</span>}
      {release.CrossReferences.length
        ? <LinkEpisodes xrefs={release.CrossReferences} series={series} episodes={episodes} isLoading={isLoading} />
        : <span className="truncate opacity-65">Not yet linked</span>}
      <span>{release.Version}</span>
      <span className="truncate">{formatReleaseSource(release.Source)}</span>
      <span className={cx('truncate', wideScreenOnly)}>{provider || '—'}</span>
      <span className={wideScreenOnly}>{formatFlag(release.IsChaptered)}</span>
      <span className={wideScreenOnly}>{formatFlag(release.IsCreditless)}</span>
      <span>{release.Released ?? '—'}</span>
      <span>{formatFlag(release.IsCensored)}</span>
      <div className="truncate" data-tooltip-id="tooltip" data-tooltip-content={release.Comment}>
        {release.IsCorrupted && <span className="mr-1 font-semibold text-panel-text-danger">CORRUPTED</span>}
        {release.IsDeprecated && <span className="mr-1 font-semibold text-panel-text-warning">DEPRECATED</span>}
        <span>{release.Comment}</span>
      </div>
    </div>
  );
};

export default LinkRow;
