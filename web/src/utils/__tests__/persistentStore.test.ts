import { afterEach, describe, expect, it, vi } from 'vitest';
import { createPersistentStore } from '../persistentStore';
import { isStorageAvailable } from '../storage';

const createStore = () => createPersistentStore('store-test', (text) => text ?? 'default', String);

describe('createPersistentStore', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('saves values and tells subscribers until they unsubscribe', () => {
    const store = createStore();
    const listener = vi.fn();
    const unsubscribe = store.subscribe(listener);

    expect(store.get()).toBe('default');
    expect(store.set('next')).toBe(true);
    expect(store.get()).toBe('next');
    expect(window.localStorage.getItem('store-test')).toBe('next');
    unsubscribe();
    store.set('last');

    expect(listener).toHaveBeenCalledTimes(1);
  });

  it('follows changes made in another tab', () => {
    const store = createStore();
    const listener = vi.fn();
    store.subscribe(listener);

    window.localStorage.setItem('store-test', 'other tab');
    window.dispatchEvent(new StorageEvent('storage', { key: 'store-test' }));

    expect(listener).toHaveBeenCalled();
    expect(store.get()).toBe('other tab');
  });

  it('keeps the value for the visit when storage is blocked', () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('blocked');
    });
    const store = createStore();

    expect(store.set('unsaved')).toBe(false);
    expect(store.get()).toBe('unsaved');
    expect(isStorageAvailable()).toBe(false);
  });
});
