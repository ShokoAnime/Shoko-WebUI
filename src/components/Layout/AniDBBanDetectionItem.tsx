import { useState } from 'react';
import { mdiAlertOctagonOutline, mdiOpenInNew } from '@mdi/js';
import Icon from '@mdi/react';

import Button from '@/components/Input/Button';
import ModalPanel from '@/components/Panels/ModalPanel';
import { dayjs } from '@/core/util';
import useDocsUrl from '@/hooks/useDocsUrl';

import type { AniDBBanItemType } from '@/core/signalr/types';

type Props = {
  type: 'HTTP' | 'UDP';
  banStatus: AniDBBanItemType;
};

const AniDBBanDetectionItem = ({ banStatus, type }: Props) => {
  const [showModal, setModalOpen] = useState(false);

  const banType = type === 'HTTP' ? 'HTTPBan' : 'UDPBan';
  const docsUrl = useDocsUrl();

  if (banStatus.UpdateType !== banType || !banStatus.Value) {
    return null;
  }

  const expiryTime = dayjs(banStatus.UpdateTime).add(banStatus.PauseTimeSecs, 's');

  return (
    <>
      <Button
        className="relative"
        onClick={() => setModalOpen(true)}
        tooltip={`AniDB ${type} Ban Detected!`}
        tooltipPlace="bottom"
      >
        <Icon path={mdiAlertOctagonOutline} size={1} className="text-topnav-icon-warning" />
        <span className="absolute -right-0.5 -bottom-1 bg-topnav-background px-0.5 text-[8px] leading-none font-bold text-topnav-icon-warning">
          {type}
        </span>
      </Button>
      <ModalPanel
        show={showModal}
        onRequestClose={() => setModalOpen(false)}
        size="sm"
        header={`AniDB ${type} Ban Detected`}
      >
        <div className="flex flex-col gap-y-6">
          <p>
            It looks like you&apos;ve been&nbsp;
            <span className="font-bold text-panel-text-important">temporarily banned</span>
            &nbsp;for excessive connection attempts. It happens and just means you&apos;ll need to wait a bit for the
            temporary ban to expire.
          </p>
          <p>
            Shoko will automatically check your ban status on:
            <br />
            <span className="font-bold text-panel-text-important">{expiryTime.format('MMMM DD')}</span>
            &nbsp;at&nbsp;
            <span className="font-bold text-panel-text-important">{expiryTime.format('h:mm A')}</span>
          </p>
          <p>
            Click the link below to learn more and how you can minimize the chances of an AniDB Ban.
          </p>
          <a
            href={`${docsUrl}/faq`}
            target="_blank"
            rel="noopener noreferrer"
            className="flex gap-x-2 font-bold text-panel-text-primary"
          >
            AniDB Ban | Shoko Docs
            <Icon path={mdiOpenInNew} size={1} />
          </a>
        </div>
      </ModalPanel>
    </>
  );
};

export default AniDBBanDetectionItem;
