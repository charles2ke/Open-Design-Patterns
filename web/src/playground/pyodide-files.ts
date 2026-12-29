import asmUrl from 'pyodide/pyodide.asm.mjs?url';
import wasmUrl from 'pyodide/pyodide.asm.wasm?url';
import lockUrl from 'pyodide/pyodide-lock.json?url';
import loaderUrl from 'pyodide/pyodide.mjs?url';
import stdlibUrl from 'pyodide/python_stdlib.zip?url';

const urls = {
  'pyodide.mjs': loaderUrl,
  'pyodide.asm.mjs': asmUrl,
  'pyodide.asm.wasm': wasmUrl,
  'pyodide-lock.json': lockUrl,
  'python_stdlib.zip': stdlibUrl,
};

/** Downloads the self-hosted Python runtime (about 13 MB, then cached by the browser). */
export async function fetchPyodideFiles(signal?: AbortSignal): Promise<Record<string, ArrayBuffer>> {
  const entries = await Promise.all(
    Object.entries(urls).map(async ([name, url]) => {
      const response = await fetch(url, { signal });
      if (!response.ok) {
        throw new Error(`Could not download the Python runtime (${name}: ${response.status}).`);
      }
      return [name, await response.arrayBuffer()] as const;
    }),
  );
  return Object.fromEntries(entries);
}
