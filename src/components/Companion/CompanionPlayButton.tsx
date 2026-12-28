import type { MouseEvent } from 'react';
import { mdiPlay } from '@mdi/js';
import { Icon } from '@mdi/react';
import cx from 'classnames';

import Button from '@/components/Input/Button';
import useCompanion from '@/hooks/useCompanion';

type Props = {
  anidbEpisodeId?: number;
  className?: string;
  shokoSeriesId?: number;
  size?: number | string;
  tooltip?: string;
};

const CompanionPlayButton = ({ anidbEpisodeId, className, shokoSeriesId, size = '2rem', tooltip }: Props) => {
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

  const defaultTooltip = anidbEpisodeId
    ? 'Play episode with Shoko Companion'
    : 'Play series with Shoko Companion';

  return (
    <Button
      className={cx(
        'pointer-events-auto flex size-14 items-center justify-center rounded-full! border-2 border-panel-text bg-panel-background-overlay text-panel-text transition-colors hover:border-button-primary hover:bg-button-primary hover:text-button-primary-text',
        className,
      )}
      onClick={handleClick}
      tooltip={tooltip ?? defaultTooltip}
    >
      <Icon path={mdiPlay} size={size} />
    </Button>
  );
};

export default CompanionPlayButton;
