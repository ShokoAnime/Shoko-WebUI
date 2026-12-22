import { mdiPencilCircleOutline } from '@mdi/js';
import { Icon } from '@mdi/react';

import BackgroundImagePlaceholderDiv from '@/components/BackgroundImagePlaceholderDiv';
import CleanDescription from '@/components/Collection/CleanDescription';
import Button from '@/components/Input/Button';

import type { TmdbSeasonType } from '@/core/types/api/tmdb';

type Props = {
  onEdit: () => void;
  season: TmdbSeasonType;
};

const SeasonSummary = ({ onEdit, season }: Props) => {
  const poster = season.Images?.Posters?.find(image => image.Preferred) ?? season.Images?.Posters?.[0];
  const isEditable = /^\d+$/.test(season.ID);

  return (
    <div className="flex gap-x-6 rounded-lg border border-panel-border bg-panel-background-transparent p-6">
      <BackgroundImagePlaceholderDiv
        image={poster}
        className="group h-[13.438rem] w-37 shrink-0 rounded-lg border border-panel-border drop-shadow-md"
        hidePlaceholderOnHover={isEditable}
        zoomOnHover
      >
        {isEditable && (
          <div className="pointer-events-none z-10 flex h-full bg-panel-background-poster-overlay p-3 opacity-0 transition-opacity group-hover:pointer-events-auto group-hover:opacity-100">
            <Button
              className="pointer-events-auto h-fit"
              onClick={onEdit}
              tooltip="Edit Season"
            >
              <Icon path={mdiPencilCircleOutline} size="2rem" />
            </Button>
          </div>
        )}
      </BackgroundImagePlaceholderDiv>
      <div className="flex grow flex-col gap-y-3 overflow-hidden">
        <div className="flex justify-between font-semibold">
          <span className="opacity-65">
            {season.SeasonNumber === 0 ? 'Specials' : `Season ${season.SeasonNumber}`}
          </span>
          <div>
            <span className="text-panel-text-important">{season.EpisodeCount}</span>
            &nbsp;
            <span>{season.EpisodeCount === 1 ? 'Episode' : 'Episodes'}</span>
          </div>
        </div>
        <div className="text-xl font-semibold">
          {season.Title}
        </div>
        <div className="line-clamp-4 text-sm">
          {season.Overview
            ? <CleanDescription text={season.Overview} />
            : <span>Season description not available.</span>}
        </div>
      </div>
    </div>
  );
};

export default SeasonSummary;
