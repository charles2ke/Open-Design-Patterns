import { afterEach, describe, expect, it, vi } from 'vitest';
import { fetchPyodideFiles } from '../pyodide-files';

describe('fetchPyodideFiles', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('downloads every file the runtime needs', async () => {
    const fetch = vi.fn(async () => new Response('data'));
    vi.stubGlobal('fetch', fetch);
    const signal = new AbortController().signal;

    expect(Object.keys(await fetchPyodideFiles(signal))).toEqual([
      'pyodide.mjs',
      'pyodide.asm.mjs',
      'pyodide.asm.wasm',
      'pyodide-lock.json',
      'python_stdlib.zip',
    ]);
    expect(fetch).toHaveBeenCalledWith(expect.any(String), { signal });
  });

  it('explains a failed download', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => new Response('', { status: 404 })));

    await expect(fetchPyodideFiles()).rejects.toThrow(
      'Could not download the Python runtime (pyodide.mjs: 404).',
    );
  });
});
