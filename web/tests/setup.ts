import 'fake-indexeddb/auto';

type TaggedOfflineFetch = typeof fetch & { __isOfflineTestFetchStub?: boolean };

const offlineTestFetchStub: TaggedOfflineFetch = Object.assign(
  function offlineTestFetch(): Promise<Response> {
    return Promise.reject(
      new TypeError('Failed to fetch (hermetic offline test stub)')
    );
  },
  { __isOfflineTestFetchStub: true as const }
);

// Replace Node undici / happy-dom http://localhost:3000 real TCP fetch with a zero-socket hermetic stub.
// Rejecting with TypeError preserves aiGateway.ts fallbackToLocalOnOffline semantics while preventing
// all 133 ECONNREFUSED ::1:3000 / 127.0.0.1:3000 socket attempts in unmocked component tests.
globalThis.fetch = offlineTestFetchStub;

if (typeof window !== 'undefined') {
  if ((window as unknown) !== (globalThis as unknown)) {
    window.fetch = ((input: RequestInfo | URL, init?: RequestInit) =>
      globalThis.fetch(input, init)) as typeof fetch;
  }

  const happyDomSettings = (
    window as unknown as {
      happyDOM?: {
        settings?: {
          disableJavaScriptFileLoading?: boolean;
          disableCSSFileLoading?: boolean;
          enableCSSFileLoading?: boolean;
          enableImageFileLoading?: boolean;
          enableIframePageLoading?: boolean;
          handleDisabledFileLoadingAsSuccess?: boolean;
          fetch?: {
            interceptor?: {
              beforeAsyncRequest?: (ctx: {
                window: { Response: typeof Response };
              }) => Promise<Response>;
              beforeSyncRequest?: () => {
                status: number;
                statusText: string;
                ok: boolean;
                url: string;
                redirected: boolean;
                headers: Record<string, string>;
                body: Uint8Array;
              };
            } | null;
          };
        };
      };
    }
  ).happyDOM?.settings;

  if (happyDomSettings) {
    happyDomSettings.disableJavaScriptFileLoading = true;
    happyDomSettings.disableCSSFileLoading = true;
    happyDomSettings.enableCSSFileLoading = false;
    happyDomSettings.enableImageFileLoading = false;
    happyDomSettings.enableIframePageLoading = false;
    happyDomSettings.handleDisabledFileLoadingAsSuccess = true;
    if (happyDomSettings.fetch) {
      happyDomSettings.fetch.interceptor = {
        beforeAsyncRequest: async ({ window: w }) =>
          new w.Response('', {
            status: 404,
            statusText: 'Hermetic offline test block',
          }),
        beforeSyncRequest: () => ({
          status: 404,
          statusText: 'Hermetic offline test block',
          ok: false,
          url: '',
          redirected: false,
          headers: {},
          body: new Uint8Array(0),
        }),
      };
    }
  }
}

if (typeof globalThis.localStorage === 'undefined') {
  const store = new Map<string, string>();
  Object.defineProperty(globalThis, 'localStorage', {
    value: {
      getItem: (key: string) => (store.has(key) ? store.get(key)! : null),
      setItem: (key: string, value: string) => {
        store.set(key, String(value));
      },
      removeItem: (key: string) => {
        store.delete(key);
      },
      clear: () => {
        store.clear();
      },
      key: (index: number) => Array.from(store.keys())[index] ?? null,
      get length() {
        return store.size;
      },
    },
    configurable: true,
    writable: true,
  });
}
