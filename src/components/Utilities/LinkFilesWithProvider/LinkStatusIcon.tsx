import { mdiLoading } from '@mdi/js';
import { Icon } from '@mdi/react';

import linkStateAttributes from './linkStateAttributes';

import type { LinkStateType } from '@/core/types/utilities/link-files-with-providers';

const LinkStatusIcon = ({ state }: { state: LinkStateType }) => {
  const { className, icon, text } = linkStateAttributes[state];

  return (
    <div className={className} data-tooltip-id="tooltip" data-tooltip-content={text}>
      <Icon path={icon} size={0.75} spin={icon === mdiLoading} title={text} />
    </div>
  );
};

export default LinkStatusIcon;
