import { mdiMinusCircleOutline } from '@mdi/js';
import { Icon } from '@mdi/react';
import cx from 'classnames';

import Button from '@/components/Input/Button';
import { getAnidbAnimeLink } from '@/core/util';
import { seasonKeyToString } from '@/core/utilities/season';

import type { StartSeasonOverrideType } from '@/core/types/api/airing-season';

type Props = {
  override: StartSeasonOverrideType;
  onRemove: () => void;
  isRemoving: boolean;
  disabled: boolean;
};

const StartSeasonOverrideRow = ({ disabled, isRemoving, onRemove, override }: Props) => (
  <div className="flex items-center justify-between gap-x-4 py-1">
    <div className="flex min-w-0 items-center gap-x-3">
      <a
        href={getAnidbAnimeLink(override.AnidbAnimeID)}
        target="_blank"
        rel="noopener noreferrer"
        className="shrink-0 text-sm text-panel-text-primary"
      >
        {override.AnidbAnimeID}
      </a>
      <span className={cx('truncate', !override.Title && 'opacity-65')}>
        {override.Title ?? 'Unknown anime'}
      </span>
    </div>
    <div className="flex shrink-0 items-center gap-x-3">
      <span className="text-sm opacity-65">
        {seasonKeyToString({ year: override.Year, season: override.Season })}
      </span>
      <Button onClick={onRemove} tooltip="Remove" disabled={disabled} loading={isRemoving}>
        <Icon className="text-panel-icon-action" path={mdiMinusCircleOutline} size={1} />
      </Button>
    </div>
  </div>
);

export default StartSeasonOverrideRow;
