import { cloneDeep } from 'lodash';

import queryClient from '@/core/react-query/queryClient';
import { usePatchSettingsMutation } from '@/core/react-query/settings/mutations';
import { useSettingsQuery } from '@/core/react-query/settings/queries';

import type { SettingsServerType, WebUISettingsType } from '@/core/types/api/settings';

type LinkViewSettings = WebUISettingsType['linkWithProviders'];

/** The saved view mode and row order of Link With Providers. */
const useLinkViewSettings = () => {
  const settings = useSettingsQuery().data;
  const { mutate: patchSettings } = usePatchSettingsMutation();
  const { order, view } = settings.WebUI_Settings.linkWithProviders;

  const updateViewSettings = (changes: Partial<LinkViewSettings>) => {
    // Still the built-in defaults, saving them would overwrite the user's settings
    if (settings.WebUI_Settings.settingsRevision === 0) return;

    const newSettings = cloneDeep(settings);
    Object.assign(newSettings.WebUI_Settings.linkWithProviders, changes);
    // Switches the view without waiting for the server. The cache holds the server's shape.
    queryClient.setQueryData<SettingsServerType>(['settings'], {
      ...newSettings,
      WebUI_Settings: JSON.stringify(newSettings.WebUI_Settings),
    });
    patchSettings(newSettings);
  };

  return { order, updateViewSettings, view };
};

export default useLinkViewSettings;
