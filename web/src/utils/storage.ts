/** Reads local storage, treating blocked storage (private mode, policy) as empty. */
export function readStorage(key: string): string | null {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

/** Returns false when the value could not be saved. */
export function writeStorage(key: string, value: string): boolean {
  try {
    window.localStorage.setItem(key, value);
    return true;
  } catch {
    return false;
  }
}

/** Private windows and browser policies can block storage, in which case nothing is kept. */
export function isStorageAvailable(): boolean {
  const key = 'design-bible-storage-check';
  if (!writeStorage(key, '1')) {
    return false;
  }
  window.localStorage.removeItem(key);
  return true;
}
