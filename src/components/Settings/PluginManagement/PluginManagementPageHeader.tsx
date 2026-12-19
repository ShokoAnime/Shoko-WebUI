import Button from '@/components/Input/Button';
import PluginUpdateSettingsButton from '@/components/Settings/PluginManagement/PluginUpdateSettingsButton';
import useNavigateVoid from '@/hooks/useNavigateVoid';

const PluginManagementPageHeader = () => {
  const navigate = useNavigateVoid();

  return (
    <div className="flex flex-col gap-y-1">
      <div className="flex items-center justify-between">
        <div className="text-xl font-semibold">Plugin Management</div>
        <div className="flex items-center gap-2">
          <PluginUpdateSettingsButton />
          <Button buttonType="secondary" buttonSize="normal" onClick={() => navigate('/webui/status')}>
            Back to Status
          </Button>
        </div>
      </div>
      <div>
        Shoko failed to start. If a plugin is the cause, disable, update or uninstall it here, then restart the server.
      </div>
    </div>
  );
};

export default PluginManagementPageHeader;
