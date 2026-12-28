import type { MouseEvent } from 'react';
import { mdiFolderOpenOutline } from '@mdi/js';
import { Icon } from '@mdi/react';
import cx from 'classnames';

import Button from '@/components/Input/Button';
import { looksLikePath } from '@/core/utilities/companion';
import useCompanion from '@/hooks/useCompanion';

type Props = {
  className?: string;
  path?: string | null;
  size?: number;
};

const OpenFolderButton = ({
  className,
  path,
  size = 0.85,
}: Props) => {
  const { enabled, openFolder } = useCompanion();

  if (!enabled || !looksLikePath(path)) return null;

  const handleClick = (event: MouseEvent<HTMLButtonElement>) => {
    event.preventDefault();
    event.stopPropagation();
    openFolder(path);
  };

  return (
    <Button
      className={cx(
        'inline-flex shrink-0 items-center justify-center text-panel-icon-action',
        className,
      )}
      onClick={handleClick}
      tooltip="Open folder with Shoko Companion"
    >
      <Icon path={mdiFolderOpenOutline} size={size} />
    </Button>
  );
};

export default OpenFolderButton;
