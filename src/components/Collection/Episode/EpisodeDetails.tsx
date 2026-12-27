import {
  mdiCalendarMonthOutline,
  mdiClipboardOutline,
  mdiClockOutline,
  mdiEyeCheckOutline,
  mdiOpenInNew,
  mdiStarHalfFull,
} from '@mdi/js';
import { Icon } from '@mdi/react';
import { toNumber } from 'lodash';

import {
  convertTimeSpanToMs,
  copyToClipboard,
  dayjs,
  formatDate,
  formatThousand,
  getAnidbEpisodeLink,
} from '@/core/util';

import type { EpisodeType } from '@/core/types/api/episode';

const getDuration = (duration: string) => {
  const minutes = dayjs.duration(convertTimeSpanToMs(duration)).asMinutes();
  const intMinutes = Math.round(toNumber(minutes));
  return `${intMinutes} minutes`;
};

const handleCopyToClipboard = (id: string) => {
  copyToClipboard(id, 'Shoko Episode ID').catch(console.error);
};

const EpisodeDetails = ({ episode }: { episode: EpisodeType }) => (
  <div className="flex max-h-52 grow flex-col gap-y-4 overflow-hidden">
    <div className="flex justify-between font-semibold">
      <div className="opacity-65">
        {episode.AniDB?.Type ?? 'Episode'}
        &nbsp;
        {episode.AniDB?.EpisodeNumber}
      </div>
      <div className="flex items-center gap-x-4">
        {episode.WatchCount > 0 && (
          <div
            className="flex items-center gap-x-2"
            data-tooltip-id="tooltip"
            data-tooltip-content={`Watched ${formatThousand(episode.WatchCount)} ${
              episode.WatchCount === 1 ? 'time' : 'times'
            }`}
          >
            <Icon className="text-panel-icon" path={mdiEyeCheckOutline} size={1} />
            <span>{formatThousand(episode.WatchCount)}</span>
          </div>
        )}
        {episode.Size > 1 && (
          <div>
            <span className="text-panel-text-important">{episode.Size}</span>
            &nbsp;
            {episode.Size === 1 ? 'File' : 'Files'}
          </div>
        )}
      </div>
    </div>

    <div className="-mt-4 flex items-center gap-x-2 text-xl font-semibold">
      {episode.Name}
    </div>

    <div className="flex flex-wrap items-center gap-x-3 text-sm font-semibold">
      <div className="flex items-center gap-x-2">
        <Icon className="text-panel-icon" path={mdiCalendarMonthOutline} size={1} />
        {formatDate(episode.AniDB?.AirDate, 'MMMM Do, YYYY') || 'Unknown'}
      </div>
      <div className="flex items-center gap-x-2">
        <Icon className="text-panel-icon" path={mdiClockOutline} size={1} />
        {getDuration(episode.Duration)}
      </div>
      <div className="flex items-center gap-x-2">
        <Icon className="text-panel-icon" path={mdiStarHalfFull} size={1} />
        {toNumber(episode.AniDB?.Rating.Value).toFixed(2)}
        &nbsp;(
        {episode.AniDB?.Rating.Votes}
        &nbsp;Votes)
      </div>
      <div
        className="flex cursor-pointer items-center gap-x-2"
        onClick={() => handleCopyToClipboard(episode.IDs.ID.toString())}
      >
        <Icon
          className="hidden text-panel-icon-action lg:inline"
          path={mdiClipboardOutline}
          size={1}
        />
        Copy ShokoID
      </div>
      {episode.AniDB?.ID && (
        <a href={getAnidbEpisodeLink(episode.AniDB.ID)} target="_blank" rel="noopener noreferrer">
          <div className="flex items-center gap-x-2 text-panel-text-primary">
            <div className="metadata-link-icon AniDB" />
            AniDB
            <Icon className="text-panel-icon-action" path={mdiOpenInNew} size={1} />
          </div>
        </a>
      )}
    </div>

    <div className="line-clamp-3">
      {episode.Description || 'Episode description not available.'}
    </div>
  </div>
);

export default EpisodeDetails;
