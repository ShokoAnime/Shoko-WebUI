import { produce } from 'immer';

import { dayjs } from '@/core/util';

import type { FileType, ReleaseInfoType, ReleaseSourceValues } from '@/core/types/api/file';
import type {
  LinkStateType,
  ManualLinkProviderType,
  ManualLinkType,
} from '@/core/types/utilities/link-files-with-providers';

export const EDITABLE_STATES = new Set<LinkStateType>(['ready', 'init']);
export const AUTO_MATCH_EPISODE_ID = -1;
export const RANGE_FILL_EPISODE_ID = -2;

export const isUserEdited = (providerName: string) => providerName.split('+').includes('User');

let lastLinkId = 0;
const generateLinkId = () => {
  if (lastLinkId === Number.MAX_SAFE_INTEGER) {
    lastLinkId = 0;
  }
  lastLinkId += 1;
  return lastLinkId;
};

export const formatReleaseSource = (source: ReleaseSourceValues) => (source === 'BluRay' ? 'Blu-Ray' : source);

/** The providers behind a release without the "User" marker, empty for a purely manual one. */
export const getProviderDisplayName = (providerName: string) =>
  providerName.split('+').filter(name => name !== 'User').join(' & ');

export const mergeReleaseInfo = (incoming: ReleaseInfoType, original: ReleaseInfoType): ReleaseInfoType =>
  produce(incoming, (draft) => {
    if (draft.Source === 'Unknown' && original.Source !== 'Unknown') {
      draft.Source = original.Source;
    }

    if (draft.Version < 1) draft.Version = 1;

    draft.FileSize ??= original.FileSize;
    draft.OriginalFilename ??= original.OriginalFilename;
    draft.IsChaptered ??= original.IsChaptered;
    draft.IsCensored ??= original.IsCensored;
    draft.IsCreditless ??= original.IsCreditless;
    draft.Group ??= original.Group;

    if (!isUserEdited(draft.ProviderName)) {
      draft.ProviderName += '+User';
    }
  });

/** An even share of an episode for the part at `index` of `count`. */
export const getSplitPercentageRange = (index: number, count: number) => ({
  PercentageStart: Math.round((index * 100) / count),
  PercentageEnd: Math.round(((index + 1) * 100) / count),
});

const createLinksFromFiles = (files: FileType[], providers: ManualLinkProviderType[]) => {
  const sortedFiles = files.toSorted((fileA, fileB) => {
    let locationA = (fileA.Locations.find(loc => loc.IsAccessible) ?? fileA.Locations[0])?.RelativePath ?? '';
    let locationB = (fileB.Locations.find(loc => loc.IsAccessible) ?? fileB.Locations[0])?.RelativePath ?? '';
    if (locationA.startsWith('dot')) locationA = `.${locationA.substring(3)}`;
    if (locationB.startsWith('dot')) locationB = `.${locationB.substring(3)}`;
    return locationA.localeCompare(locationB, 'en-US', {
      numeric: true,
      ignorePunctuation: true,
      sensitivity: 'base',
    });
  });

  const hasEnabledProviders = providers.some(provider => provider.enabled);
  const newLinks: Record<number, ManualLinkType> = {};
  sortedFiles.forEach((file) => {
    const now = dayjs().toISOString();
    const release: ReleaseInfoType = {
      OriginalFilename: file.Locations?.[0]?.RelativePath.split(/[/\\]/g).pop(),
      ProviderName: 'User',
      Version: 1,
      Source: 'Unknown',
      CrossReferences: [],
      FileSize: file.Size,
      Hashes: file.Hashes,
      IsCorrupted: false,
      IsDeprecated: false,
      Released: file.MediaInfo?.Encoded?.slice(0, 10) ?? file.Created?.slice(0, 10),
      Created: now,
      Updated: now,
    };

    const linkId = generateLinkId();
    if (file.Imported) {
      newLinks[linkId] = {
        id: linkId,
        file,
        providers: [],
        state: 'fetching',
        release,
      };
    } else {
      newLinks[linkId] = {
        id: linkId,
        file,
        providers,
        state: hasEnabledProviders ? 'searching' : 'init',
        release,
      };
    }
  });

  return newLinks;
};

export default createLinksFromFiles;
