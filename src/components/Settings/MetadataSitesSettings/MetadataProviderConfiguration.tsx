import AnimateHeight from 'react-animate-height';
import { mdiChevronDown } from '@mdi/js';
import { Icon } from '@mdi/react';
import cx from 'classnames';
import { useToggle } from 'usehooks-ts';

import ConfigurationEditor from '@/components/DynamicUi/ConfigurationEditor';
import InsetPanel from '@/components/Panels/InsetPanel';
import { invalidateQueries } from '@/core/react-query/queryClient';
import { getDistinctPluginName } from '@/core/utilities/getDistinctPluginName';

import type { ConfigurationInfoType } from '@/core/types/api/configuration';

type Props = {
  configuration: ConfigurationInfoType;
  providerName: string;
};

/**
 * A provider's own configuration, collapsed until opened and loaded only then. It is saved through
 * `PUT Configuration/{id}` with its own button, apart from the page's Save.
 */
const MetadataProviderConfiguration = ({ configuration, providerName }: Props) => {
  const [open, toggleOpen] = useToggle(false);
  const pluginName = getDistinctPluginName(providerName, configuration.Plugin.Name);

  return (
    <InsetPanel className="flex flex-col">
      <button
        type="button"
        className="flex items-center justify-between px-4 py-2 text-left"
        onClick={toggleOpen}
        aria-expanded={open}
      >
        <span className="flex items-center gap-x-1">
          {`${providerName} Settings`}
          {pluginName && <span className="text-xs opacity-65">{`(${pluginName})`}</span>}
        </span>
        <Icon path={mdiChevronDown} size={1} className={cx('transition-transform', open && 'rotate-180')} />
      </button>
      <AnimateHeight height={open ? 'auto' : 0}>
        <div className="flex flex-col gap-y-4 border-t border-panel-border p-4">
          <div className="text-sm opacity-65">
            Kept in the provider&apos;s own configuration and saved with the button below, not with the page&apos;s
            Save.
          </div>
          {configuration.RestartPendingFor.length > 0 && (
            <div className="text-sm text-panel-text-warning">
              {`A restart is needed for ${configuration.RestartPendingFor.join(', ')} to take effect.`}
            </div>
          )}
          <ConfigurationEditor
            configurationId={configuration.ID}
            enabled={open}
            onSaved={() => {
              // Whether the provider is configured may follow from its settings.
              invalidateQueries(['metadata', 'provider']);
              invalidateQueries(['metadata', 'source']);
            }}
            saveLabel={`Save ${providerName} Settings`}
            subject={`${providerName} settings`}
          />
        </div>
      </AnimateHeight>
    </InsetPanel>
  );
};

export default MetadataProviderConfiguration;
