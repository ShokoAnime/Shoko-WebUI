import type { ConfigurationInfoType } from '@/core/types/api/configuration';
import type { ReleaseChannelValues } from '@/core/types/api/init';

export type PackageThumbnailInfoType = {
  MimeType: string;
  Width: number;
  Height: number;
};

export type PluginInfoType = {
  ID: string;
  Name: string;
  Description: string;
  Version: string;
  RuntimeIdentifier: string;
  AbstractionVersion: string;
  SourceRevision?: string;
  ReleaseTag?: string;
  Channel: ReleaseChannelValues;
  ReleasedAt: string;
  Authors?: string;
  RepositoryUrl?: string;
  HomepageUrl?: string;
  LoadOrder: number;
  Thumbnail?: PackageThumbnailInfoType;
  InstalledAt: string;
  IsInstalled: boolean;
  IsEnabled: boolean;
  IsPinned: boolean;
  IsActive: boolean;
  RestartPending: boolean;
  CanLoad: boolean;
  CannotLoadReason?: string | null;
  HasFailed: boolean;
  FailureReason?: string | null;
  CanUninstall: boolean;
  CanEnableOrDisable: boolean;
  Configuration?: Omit<ConfigurationInfoType, 'Plugin'> | null;
  ContainingDirectory?: string;
  DLLs: string[];
};

export type PluginPageType = {
  ID: string;
  Name: string;
  Url: string;
  CanEmbed: boolean;
};

export type SharedPluginPageType = PluginPageType & {
  PluginInfo: PluginInfoType;
};

export type PluginFeatureType = {
  PluginID: string;
  Name: string;
  Version: string;
  Visibility: 'Anonymous' | 'Authenticated' | 'Admin';
  Metadata: Record<string, unknown> | null;
};
