import { loadingBus } from './loadingBus';

/**
 * Compatibility facade delegating to loadingBus.
 * Global window.fetch monkey-patching has been removed in favor of opt-in loading via apiClient.
 */
export const apiInterceptor = {
  subscribe: (callback: (isLoading: boolean) => void) => loadingBus.subscribe(callback),
  requestStarted: () => loadingBus.start(),
  requestFinished: () => loadingBus.finish(),
  init: () => {
    // No-op: global window.fetch patching intentionally removed (AUD-06).
  },
};
