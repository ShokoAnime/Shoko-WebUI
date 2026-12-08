import { Icon } from '@mdi/react';
import cx from 'classnames';

export type MenuItemProps = {
  id: string;
  text: string;
  icon: string;
  onClick: () => void;
  isHighlighted: boolean;
  hideText?: boolean;
  tooltip?: string;
};

const MenuItem = ({ hideText = false, icon, id, isHighlighted, onClick, text, tooltip }: MenuItemProps) => (
  <div
    key={id}
    className={cx(
      'flex cursor-pointer items-center gap-x-3 transition-colors hover:text-topnav-text-primary',
      isHighlighted && 'text-topnav-text-primary',
    )}
    onClick={onClick}
    data-tooltip-id={tooltip ? 'tooltip' : undefined}
    data-tooltip-content={tooltip}
    data-tooltip-place={tooltip ? 'bottom' : undefined}
  >
    <Icon path={icon} size={1} />
    {!hideText && <span>{text}</span>}
  </div>
);

export default MenuItem;
