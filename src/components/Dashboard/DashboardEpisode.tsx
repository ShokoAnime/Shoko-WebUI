import { Link } from 'react-router';

import BackgroundImagePlaceholderDiv from '@/components/BackgroundImagePlaceholderDiv';
import CompanionPlayButton from '@/components/Companion/CompanionPlayButton';

import type { ImageType } from '@/core/types/api/common';

type Props = {
  canPlay?: boolean;
  episodeId: number;
  shokoId: number;
  thumbnail?: ImageType;
  title: string;
  subtitle: string;
};

const DashboardEpisode = ({ canPlay = false, episodeId, shokoId, subtitle, thumbnail, title }: Props) => (
  <Link
    className="group flex w-115 shrink-0 flex-col justify-center"
    to={`/webui/collection/series/${shokoId}`}
  >
    <div
      key={`episode-${episodeId}`}
      className="flex w-full shrink-0 flex-col"
    >
      <BackgroundImagePlaceholderDiv
        image={thumbnail}
        className="h-65 rounded-lg border border-panel-border drop-shadow-md"
        hidePlaceholderOnHover
        overlayOnHover
        zoomOnHover
      >
        {canPlay && (
          <div className="pointer-events-none absolute top-1/2 left-1/2 z-60 -translate-1/2 opacity-0 transition-opacity group-hover:pointer-events-auto group-hover:opacity-100">
            <CompanionPlayButton anidbEpisodeId={episodeId} />
          </div>
        )}
      </BackgroundImagePlaceholderDiv>

      <div
        className="mt-4 truncate text-center font-semibold"
        data-tooltip-id="tooltip"
        data-tooltip-content={title}
        data-tooltip-delay-show={500}
      >
        {title}
      </div>

      {subtitle && (
        <div
          className="truncate text-center font-semibold opacity-65"
          data-tooltip-id="tooltip"
          data-tooltip-content={subtitle}
          data-tooltip-delay-show={500}
        >
          {subtitle}
        </div>
      )}
    </div>
  </Link>
);

export default DashboardEpisode;
