import { afterEach, describe, expect, it, vi } from 'vitest';
import { LANGUAGE_STORAGE_KEY, loadPreferredLanguage, savePreferredLanguage } from '../preferredLanguage';
import { readStorage, writeStorage } from '../storage';

describe('storage', () => {
  afterEach(() => vi.restoreAllMocks());

  it('reads back what was written', () => {
    expect(writeStorage('key', 'value')).toBe(true);
    expect(readStorage('key')).toBe('value');
  });

  it('tolerates blocked storage', () => {
    const blocked = () => {
      throw new DOMException('Blocked', 'SecurityError');
    };
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(blocked);
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(blocked);

    expect(writeStorage('key', 'value')).toBe(false);
    expect(readStorage('key')).toBeNull();
  });
});

describe('preferred language', () => {
  it('defaults to C# and remembers a valid choice', () => {
    expect(loadPreferredLanguage()).toBe('csharp');
    savePreferredLanguage('go');
    expect(loadPreferredLanguage()).toBe('go');
  });

  it('ignores a language that no longer exists', () => {
    window.localStorage.setItem(LANGUAGE_STORAGE_KEY, 'cobol');
    expect(loadPreferredLanguage()).toBe('csharp');
  });
});
