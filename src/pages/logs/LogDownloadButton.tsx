import { Menu, MenuButton, MenuItems } from '@headlessui/react';
import { mdiChevronDown, mdiCodeJson, mdiDownload, mdiFileDocumentOutline } from '@mdi/js';
import { Icon } from '@mdi/react';
import cx from 'classnames';

import { buttonTypeClasses } from '@/components/Input/Button.utils';
import DropdownMenuItem from '@/components/Input/DropdownMenuItem';
import IconButton from '@/components/Input/IconButton';

import type { LogDownloadFormatType } from '@/core/react-query/logging/types';

type Props = {
  formatDisabled: boolean;
  isDownloading: boolean;
  onDownload: (format?: LogDownloadFormatType) => void;
};

const formats: { icon: string, label: string, value: LogDownloadFormatType }[] = [
  { icon: mdiFileDocumentOutline, label: 'Simple (default)', value: 'simple' },
  { icon: mdiFileDocumentOutline, label: 'Full', value: 'full' },
  { icon: mdiCodeJson, label: 'JSON Lines', value: 'json' },
];

const LogDownloadButton = ({ formatDisabled, isDownloading, onDownload }: Props) => (
  <div className="flex">
    <IconButton
      icon={mdiDownload}
      buttonType="secondary"
      buttonSize="normal"
      className="rounded-r-none!"
      loading={isDownloading}
      onClick={() => onDownload()}
      tooltip="Download logs"
    />
    <Menu>
      <MenuButton
        className={cx(
          'rounded-r-lg border-l-0! px-1 transition ease-in-out disabled:cursor-default disabled:opacity-65 data-open:bg-button-secondary-hover',
          buttonTypeClasses.secondary,
        )}
        disabled={formatDisabled || isDownloading}
        data-tooltip-id="tooltip"
        data-tooltip-content="Choose download format"
      >
        <Icon path={mdiChevronDown} size={1} />
      </MenuButton>
      <MenuItems
        anchor="bottom end"
        transition
        className="z-10 w-auto origin-top-right rounded-lg border border-panel-border bg-panel-background-alt drop-shadow-sm transition [--anchor-gap:--spacing(2)] data-closed:scale-95 data-closed:opacity-0"
      >
        {formats.map(({ icon, label, value }) => (
          <DropdownMenuItem
            key={value}
            icon={icon}
            text={label}
            onClick={() => onDownload(value)}
          />
        ))}
      </MenuItems>
    </Menu>
  </div>
);

export default LogDownloadButton;
