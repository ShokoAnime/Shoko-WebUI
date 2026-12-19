import { mdiFileDownloadOutline } from '@mdi/js';
import { Icon } from '@mdi/react';

import Button from '@/components/Input/Button';

type Props = {
  isDownloading: boolean;
  onDownload: () => void;
};

const LogLegacyFileView = ({ isDownloading, onDownload }: Props) => (
  <div className="flex w-full flex-col items-center justify-center gap-y-2 rounded-lg bg-panel-input text-panel-text">
    <Icon path={mdiFileDownloadOutline} size={2} className="opacity-50" />
    <div className="font-semibold">This log file is in an old format and can&apos;t be displayed.</div>
    <Button buttonType="primary" buttonSize="small" className="mt-2" loading={isDownloading} onClick={onDownload}>
      Download file
    </Button>
  </div>
);

export default LogLegacyFileView;
