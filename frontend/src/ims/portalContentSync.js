const CHANNEL_NAME = "pp-portal-content-v1";
const STORAGE_KEY = "pp-portal-content-updated";

let channel = null;
const listeners = new Set();

function dispatch(msg) {
  listeners.forEach((listener) => {
    try {
      listener(msg);
    } catch {
      /* ignore listener errors */
    }
  });
}

function ensureChannel() {
  if (typeof BroadcastChannel === "undefined" || channel) return;
  channel = new BroadcastChannel(CHANNEL_NAME);
  channel.onmessage = (event) => {
    const msg = event?.data;
    if (msg?.type === "updated") dispatch(msg);
  };
}

/** True when a CMS update event targets this page key (or all pages). */
export function portalContentUpdateMatches(pageKey, eventPageKey) {
  if (!eventPageKey) return true;
  return pageKey === eventPageKey;
}

/** Notify all open public tabs that CMS content changed. */
export function notifyPortalContentUpdated(pageKey = null) {
  const msg = { type: "updated", pageKey, at: Date.now() };
  try {
    const bc = new BroadcastChannel(CHANNEL_NAME);
    bc.postMessage(msg);
    bc.close();
  } catch {
    /* BroadcastChannel unavailable */
  }
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(msg));
  } catch {
    /* storage unavailable */
  }
  dispatch(msg);
}

export function subscribePortalContentUpdates(listener) {
  ensureChannel();
  listeners.add(listener);
  const onStorage = (event) => {
    if (event.key !== STORAGE_KEY || !event.newValue) return;
    try {
      dispatch(JSON.parse(event.newValue));
    } catch {
      /* ignore malformed payload */
    }
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
  };
}

export function attachPortalContentLiveRefresh(pageKey, refresh) {
  const unsubscribe = subscribePortalContentUpdates((msg) => {
    if (portalContentUpdateMatches(pageKey, msg.pageKey)) {
      refresh({ force: true, silent: true });
    }
  });

  const onFocus = () => refresh({ force: true, silent: true });
  const onVisible = () => {
    if (document.visibilityState === "visible") refresh({ force: true, silent: true });
  };

  window.addEventListener("focus", onFocus);
  document.addEventListener("visibilitychange", onVisible);
  window.addEventListener("pageshow", onFocus);

  return () => {
    unsubscribe();
    window.removeEventListener("focus", onFocus);
    document.removeEventListener("visibilitychange", onVisible);
    window.removeEventListener("pageshow", onFocus);
  };
}
