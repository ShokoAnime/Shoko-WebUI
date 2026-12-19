import { useHotkeys } from 'react-hotkeys-hook';

import ConfigurationEditor from '@/components/DynamicUi/ConfigurationEditor';
import ModalPanel from '@/components/Panels/ModalPanel';
import useToggleModalKeybinds from '@/hooks/useToggleModalKeybinds';

import type { ReleaseProviderInfoType } from '@/core/react-query/release-info/types';

type Props = {
  onClose: () => void;
  provider: ReleaseProviderInfoType | undefined;
};

const ProviderConfigurationModal = ({ onClose, provider }: Props) => {
  const configuration = provider?.Configuration;

  useToggleModalKeybinds(!!configuration, 'nested-modal');
  useHotkeys('escape', onClose, { scopes: 'nested-modal' });

  return (
    <ModalPanel
      show={!!configuration}
      onRequestClose={onClose}
      header={`${provider?.Name ?? ''} Settings`}
      size="md"
      overlayClassName="!z-[90]"
    >
      {configuration && (
        <ConfigurationEditor
          configurationId={configuration.ID}
          saveLabel="Save Settings"
          subject={`${provider.Name} settings`}
        />
      )}
    </ModalPanel>
  );
};

export default ProviderConfigurationModal;
