const STORAGE_KEY = 'preloadErrorReloadedAt';
const MIN_RELOAD_INTERVAL = 60_000;

let reloadPending = false;

// Errors raised while the recovering reload is under way are not worth reporting.
export const isReloadPending = () => reloadPending;

// A lazy chunk fails to load when the Web UI was updated underneath the running app, which only a reload fixes.
const reloadOnPreloadError = () => {
  window.addEventListener('vite:preloadError', () => {
    // Guards against a reload loop when the chunk is broken for some other reason.
    const reloadedAt = Number(sessionStorage.getItem(STORAGE_KEY));
    if (Date.now() - reloadedAt < MIN_RELOAD_INTERVAL) return;

    sessionStorage.setItem(STORAGE_KEY, String(Date.now()));
    reloadPending = true;
    window.location.reload();
  });
};

export default reloadOnPreloadError;
