import UpdateModal from '@/components/Dashboard/UpdateModal';
import { useSettingsQuery } from '@/core/react-query/settings/queries';
import { useUpdateWebuiMutation } from '@/core/react-query/webui/mutations';
import { useWebuiUpdateCheckQuery } from '@/core/react-query/webui/queries';
import toast from '@/core/toast';
import { getUiVersion, isDebug } from '@/core/util';

type Props = {
  onClose: () => void;
  show: boolean;
};

const WebUIUpdateModal = ({ onClose, show }: Props) => {
  const settingsQuery = useSettingsQuery();
  const { updateChannel } = settingsQuery.data.WebUI_Settings;

  const { data: updateCheckData } = useWebuiUpdateCheckQuery(
    { channel: updateChannel, force: false },
    show && !isDebug() && settingsQuery.isSuccess,
  );

  const {
    isPending: isUpdatePending,
    isSuccess: isUpdateSuccess,
    mutate: updateWebui,
  } = useUpdateWebuiMutation();

  const handleUpdate = () => {
    toast.info('', 'Updating WebUI...', { autoClose: false, toastId: 'webui-updating' });

    // The server has replaced the bundle this page is running, so reload straight away.
    updateWebui(updateChannel, {
      onError: () => toast.dismiss('webui-updating'),
      onSuccess: () => window.location.reload(),
    });
  };

  return (
    <UpdateModal
      currentVersion={getUiVersion()}
      handleUpdate={handleUpdate}
      latestVersion={updateCheckData?.Version}
      onClose={onClose}
      show={show}
      type="WebUI"
      updatePending={isUpdatePending}
      updateSuccess={isUpdateSuccess}
    >
      {(updateCheckData?.Description ?? 'No changelog available!')
        .replace(/<!--.*What's Changed/gs, '')
        .replace(/ by @\w+ in https.*/g, '')}
    </UpdateModal>
  );
};

export default WebUIUpdateModal;
