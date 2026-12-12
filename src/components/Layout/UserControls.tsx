import { NavLink } from 'react-router';
import { mdiCogOutline, mdiLogout, mdiServer } from '@mdi/js';
import { Icon } from '@mdi/react';
import cx from 'classnames';

import Button from '@/components/Input/Button';
import RestartNotice from '@/components/RestartNotice';
import Events from '@/core/events';
import { useCurrentUserQuery } from '@/core/react-query/user/queries';
import { useDispatch, useSelector } from '@/core/store';

const QueueCount = () => {
  const queue = useSelector(state => state.mainpage.queueStatus);

  return (
    <div
      className="flex items-center gap-x-2"
      data-tooltip-id="tooltip"
      data-tooltip-content={`Queue Count: ${queue.TotalCount}`}
    >
      <Icon path={mdiServer} size={1} />
      <span className="text-header-text-important">
        {queue.TotalCount}
      </span>
    </div>
  );
};

type UserControlsProps = {
  onSettingsClick: () => void;
};

const UserControls = ({ onSettingsClick }: UserControlsProps) => {
  const dispatch = useDispatch();
  const currentUserQuery = useCurrentUserQuery();
  const layoutEditMode = useSelector(state => state.mainpage.layoutEditMode);

  return (
    <div className="flex items-center gap-x-6">
      <RestartNotice />
      <QueueCount />
      <div className="flex items-center gap-x-2">
        <div className="mr-1 flex size-8 items-center justify-center rounded-full bg-header-user-background text-xl text-header-user-text">
          {currentUserQuery.data?.Avatar
            ? <img src={currentUserQuery.data?.Avatar} alt="avatar" className="size-8 rounded-full" />
            : currentUserQuery.data?.Username.charAt(0)}
        </div>
        <span className="text-header-text">{currentUserQuery.data?.Username}</span>
      </div>
      <NavLink
        to="settings"
        className={({ isActive }) =>
          cx({ 'text-topnav-text-primary': isActive, 'pointer-events-none opacity-65': layoutEditMode })}
        onClick={onSettingsClick}
        data-tooltip-id="tooltip"
        data-tooltip-content="Settings"
        data-tooltip-place="bottom"
      >
        <Icon
          className="transition-colors hover:text-header-icon-primary"
          path={mdiCogOutline}
          size={1}
        />
      </NavLink>
      <Button
        onClick={() => dispatch({ type: Events.AUTH_LOGOUT })}
        tooltip="Log out"
        tooltipPlace="bottom"
      >
        <Icon
          className="transition-colors hover:text-header-icon-primary"
          path={mdiLogout}
          size={1}
        />
      </Button>
    </div>
  );
};

export default UserControls;
