/* oxlint-disable typescript/no-unsafe-return */
/* oxlint-disable typescript/no-unsafe-assignment */
/* oxlint-disable typescript/no-unsafe-member-access */
// The shape of persisted settings from older revisions is unknown (and may change between revisions),
// so nearly every line in this file works on an `any` value. The suppressions are file-level because
// per-line disables would repeat on almost every line. Feel free to remove them if you can fix this
// file without deleting it.
import type { WebUISettingsType } from './types/api/settings';
import type { ManualLinkProviderType } from './types/utilities/link-files-with-providers';

export const webuiSettingsPatches = {
  5: (oldWebuiSettings) => {
    const webuiSettings = oldWebuiSettings;
    if (oldWebuiSettings.updateChannel === 'unstable') webuiSettings.updateChannel = 'Dev';
    else webuiSettings.updateChannel = 'Stable';
    return { ...webuiSettings, settingsRevision: 5 };
  },
  6: (oldWebuiSettings) => {
    const webuiSettings = oldWebuiSettings;
    delete webuiSettings.collection.list.showRandomPoster;
    delete webuiSettings.collection.poster.showRandomPoster;
    webuiSettings.collection.image = {
      showRandomPoster:
        (oldWebuiSettings.collection.list.showRandomPoster || oldWebuiSettings.collection.poster.showRandomPoster)
          ?? false,
      showRandomFanart: false,
    };
    return { ...webuiSettings, settingsRevision: 6 };
  },
  7: (oldWebuiSettings) => {
    const webuiSettings = oldWebuiSettings;
    webuiSettings.collection.image.useThumbnailFallback = false;
    return { ...webuiSettings, settingsRevision: 7 };
  },
  8: (oldWebuiSettings) => {
    const webuiSettings = oldWebuiSettings;
    webuiSettings.collection.image.showRandomBackdrop = webuiSettings.collection.image.showRandomFanart;
    delete webuiSettings.collection.image.showRandomFanart;
    return { ...webuiSettings, settingsRevision: 8 };
  },
  9: (oldWebuiSettings) => {
    const webuiSettings = oldWebuiSettings;
    webuiSettings.collection.tmdb.includeRestricted = false;
    return { ...webuiSettings, settingsRevision: 9 };
  },
  10: (oldWebuiSettings) => {
    const webuiSettings = oldWebuiSettings;
    webuiSettings.collection.anidb.filterDescription = false;
    return { ...webuiSettings, settingsRevision: 10 };
  },
  11: (oldWebuiSettings) => {
    const webuiSettings = oldWebuiSettings;
    webuiSettings.dashboard.hideManagedFolders = webuiSettings.dashboard.hideImportFolders;
    delete webuiSettings.dashboard.hideImportFolders;
    // oxlint-disable-next-line typescript/no-unsafe-call -- legacy layout may not have this key
    let layoutItem = webuiSettings.layout.dashboard.lg.find(item => item.i === 'importFolders');
    if (layoutItem) layoutItem.i = 'managedFolders';
    // oxlint-disable-next-line typescript/no-unsafe-call -- legacy layout may not have this key
    layoutItem = webuiSettings.layout.dashboard.md.find(item => item.i === 'importFolders');
    if (layoutItem) layoutItem.i = 'managedFolders';
    return { ...webuiSettings, settingsRevision: 11 };
  },
  12: (oldWebuiSettings) => {
    const webuiSettings = oldWebuiSettings;
    webuiSettings.collection.metadata = {
      includeRestricted: webuiSettings.collection.tmdb?.includeRestricted ?? false,
    };
    delete webuiSettings.collection.tmdb;
    return { ...webuiSettings, settingsRevision: 12 };
  },
  13: (oldWebuiSettings) => {
    const anidbProviderId = '637059e3-6100-5f2d-bacb-8d9c71ae946e';
    const offlineImporterProviderId = 'cd1a838e-1b48-5b7d-beb4-c52187fe4acf';
    const webuiSettings = oldWebuiSettings;
    const providers: ManualLinkProviderType[] = webuiSettings.releaseInfoProviders ?? [];
    // Only replace a list that was never saved, or that is still the old default of AniDB alone.
    const isAnidbOnly = providers.some(provider => provider.id === anidbProviderId && provider.enabled)
      && providers.every(provider => provider.id === anidbProviderId || !provider.enabled);
    if (providers.length === 0 || isAnidbOnly) {
      webuiSettings.releaseInfoProviders = [
        { id: offlineImporterProviderId, enabled: true },
        ...providers
          .filter(provider => provider.id !== offlineImporterProviderId)
          .map(provider => ({ id: provider.id, enabled: false })),
      ];
    }
    return { ...webuiSettings, settingsRevision: 13 };
  },
  // oxlint-disable-next-line typescript/no-explicit-any -- legacy persisted settings have an unknown shape
} as Record<number, (oldWebuiSettings: any) => WebUISettingsType>;
