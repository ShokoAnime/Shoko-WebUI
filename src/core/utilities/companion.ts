import type { ManagedFolderType } from '@/core/types/api/managed-folder';

export const getCompanionHost = () => {
  const { host, port } = window.location;
  if (!port && (host === 'localhost' || host === '127.0.0.1')) return `${host}:8111`;
  return host;
};

export const normalizeServerSubPath = (subPath: string) => {
  const trimmed = subPath.trim();
  if (!trimmed) return '';
  const withLeadingSlash = trimmed.startsWith('/') ? trimmed : `/${trimmed}`;
  return withLeadingSlash.replace(/\/+$/, '');
};

export const cleanFolderPath = (path: string) => {
  const trimmed = path.trim();
  if (!trimmed) return '';
  if (/^[a-zA-Z]:[\\/]+$/.test(trimmed)) return `${trimmed[0]}:\\`;
  if (/^\/+$/.test(trimmed)) return '/';
  return trimmed.replace(/[\\/]+$/, '');
};

export const looksLikePath = (value: string | null | undefined): value is string => {
  if (!value) return false;
  const trimmed = value.trim();
  if (trimmed.length < 3) return false;
  if (/^[a-zA-Z]:[\\/]/.test(trimmed)) return true;
  if (/^\\\\/.test(trimmed)) return true;
  return trimmed.startsWith('/');
};

export const getDirectoryPath = (path: string | null | undefined): string | null => {
  if (!path) return null;
  const trimmed = path.trim();
  if (!trimmed) return null;
  const lastSeparator = Math.max(trimmed.lastIndexOf('/'), trimmed.lastIndexOf('\\'));
  if (lastSeparator === -1) return null;
  const dir = trimmed.slice(0, lastSeparator + 1);
  return cleanFolderPath(dir) || null;
};

export const resolveFileFolderPath = (
  location: { AbsolutePath?: string, ManagedFolderID?: number, RelativePath?: string } | undefined,
  managedFolders: ManagedFolderType[] = [],
): string | null => {
  if (!location) return null;
  if (looksLikePath(location.AbsolutePath)) return getDirectoryPath(location.AbsolutePath);
  if (!location.RelativePath) return null;

  const folder = managedFolders.find(item => item.ID === location.ManagedFolderID);
  if (!folder?.Path) return null;

  const base = cleanFolderPath(folder.Path);
  const separator = base.includes('\\') && !base.includes('/') ? '\\' : '/';
  const relative = location.RelativePath.replace(/^[\\/]+/, '');
  const combined = relative ? `${base}${separator}${relative}` : base;
  return getDirectoryPath(combined);
};

export const buildCompanionBaseUrl = (serverSubPath = '') =>
  `shoko://${getCompanionHost()}${normalizeServerSubPath(serverSubPath)}`;

export const buildCompanionPlayUrl = (playlist: string, serverSubPath = '') =>
  `${buildCompanionBaseUrl(serverSubPath)}/play?playlist=${encodeURIComponent(playlist)}`;

export const buildCompanionOpenFolderUrl = (path: string, serverSubPath = '') =>
  `${buildCompanionBaseUrl(serverSubPath)}/open-folder?path=${encodeURIComponent(cleanFolderPath(path))}`;
