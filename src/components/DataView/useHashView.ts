"use client";

import { useCallback, useSyncExternalStore } from "react";

type ViewKey = "list" | "calendar" | "map";

const HASH_KEYS: ViewKey[] = ["calendar", "map"];

function hashToView(hash: string): ViewKey {
  const key = hash.replace("#", "") as ViewKey;
  return HASH_KEYS.includes(key) ? key : "list";
}

function subscribe(onChange: () => void): () => void {
  window.addEventListener("popstate", onChange);
  window.addEventListener("hashchange", onChange);
  return () => {
    window.removeEventListener("popstate", onChange);
    window.removeEventListener("hashchange", onChange);
  };
}

function getSnapshot(): ViewKey {
  return hashToView(window.location.hash);
}

// The hash is never available during SSR, so the server always renders the
// default view. useSyncExternalStore reconciles to the real client hash on
// hydration without a mismatch warning.
function getServerSnapshot(): ViewKey {
  return "list";
}

export function useHashView(): [ViewKey, (v: ViewKey) => void] {
  const view = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  const setView = useCallback((v: ViewKey) => {
    const target = HASH_KEYS.includes(v)
      ? `#${v}`
      : location.pathname + location.search;
    history.pushState(null, "", target);
    // pushState fires neither popstate nor hashchange, so notify subscribers
    // manually to re-read the snapshot.
    window.dispatchEvent(new PopStateEvent("popstate"));
  }, []);

  return [view, setView];
}
