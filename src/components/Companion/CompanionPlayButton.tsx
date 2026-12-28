import type { MouseEvent } from 'react';
import { mdiPlay } from '@mdi/js';
import { Icon } from '@mdi/react';

import Button from '@/components/Input/Button';
import useCompanion from '@/hooks/useCompanion';

type Props = {
  anidbEpisodeId?: number;
  shokoSeriesId?: number;
};

const CompanionPlayButton = ({ anidbEpisodeId, shokoSeriesId }: Props) => {
  const { enabled, playEpisode, playSeries } = useCompanion();

  if (!enabled || (!anidbEpisodeId && !shokoSeriesId)) return null;

  const handleClick = (event: MouseEvent<HTMLButtonElement>) => {
    event.preventDefault();
    event.stopPropagation();

    if (anidbEpisodeId) {
      playEpisode(anidbEpisodeId);
    } else if (shokoSeriesId) {
      playSeries(shokoSeriesId);
    }
  };

  const tooltip = anidbEpisodeId
    ? 'Play episode with Shoko Companion'
    : 'Play series with Shoko Companion';

  return (
    <Button
      className="pointer-events-auto flex size-14 items-center justify-center rounded-full! border-2 border-panel-text bg-panel-background-overlay text-panel-text transition-colors hover:border-button-primary hover:bg-button-primary hover:text-button-primary-text"
      onClick={handleClick}
      tooltip={tooltip}
    >
      <Icon path={mdiPlay} size="2rem" />
    </Button>
  );
};

export default CompanionPlayButton;
