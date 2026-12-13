"use client";

const STORAGE_EVENT = "pnl-local-storage-change";

type StorageDetail = {
  key: string;
};

export function readLocalStorage<T>(key: string, fallback: T, parse?: (raw: string) => T): T {
  if (typeof window === "undefined") return fallback;

  try {
    const raw = window.localStorage.getItem(key);
    if (raw === null) return fallback;
    return parse ? parse(raw) : (raw as T);
  } catch {
    return fallback;
  }
}

export function subscribeLocalStorage(onChange: () => void, keys: string[]) {
  if (typeof window === "undefined") return () => {};

  const watched = new Set(keys);

  const handleStorage = (event: StorageEvent) => {
    if (!event.key || watched.has(event.key)) onChange();
  };

  const handleCustom = (event: Event) => {
    const customEvent = event as CustomEvent<StorageDetail>;
    if (watched.has(customEvent.detail?.key)) onChange();
  };

  window.addEventListener("storage", handleStorage);
  window.addEventListener(STORAGE_EVENT, handleCustom as EventListener);

  return () => {
    window.removeEventListener("storage", handleStorage);
    window.removeEventListener(STORAGE_EVENT, handleCustom as EventListener);
  };
}

export function emitLocalStorageChange(key: string) {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new CustomEvent<StorageDetail>(STORAGE_EVENT, { detail: { key } }));
}
