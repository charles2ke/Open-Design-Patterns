import { readStorage, writeStorage } from './storage';

export interface PersistentStore<T> {
  get: () => T;
  /** Returns false when the value could not be saved and only lasts until the page closes. */
  set: (value: T) => boolean;
  subscribe: (listener: () => void) => () => void;
}

/** A value kept in local storage, for `useSyncExternalStore`. Follows changes from other tabs. */
export function createPersistentStore<T>(
  key: string,
  parse: (text: string | null) => T,
  serialize: (value: T) => string,
): PersistentStore<T> {
  let raw = readStorage(key);
  let value = parse(raw);
  const listeners = new Set<() => void>();

  return {
    get() {
      const stored = readStorage(key);
      if (stored !== raw) {
        raw = stored;
        value = parse(stored);
      }
      return value;
    },
    set(next) {
      const saved = writeStorage(key, serialize(next));
      raw = readStorage(key);
      value = next;
      listeners.forEach((listener) => listener());
      return saved;
    },
    subscribe(listener) {
      listeners.add(listener);
      window.addEventListener('storage', listener);
      return () => {
        listeners.delete(listener);
        window.removeEventListener('storage', listener);
      };
    },
  };
}
