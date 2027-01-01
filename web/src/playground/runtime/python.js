// Runs inside a worker in the sandboxed iframe. The page supplies every Pyodide file, so the
// sandbox itself never needs network access.
const send = (type, text = '') => postMessage({ type, text });

const contentTypes = { wasm: 'application/wasm', json: 'application/json' };

function importModule(source) {
  return import(URL.createObjectURL(new Blob([source], { type: 'text/javascript' })));
}

addEventListener('message', async ({ data }) => {
  const { code, files } = data;
  try {
    globalThis.fetch = async (url) => {
      const name = String(url).split('/').pop();
      if (!(name in files)) throw new Error('Network access is disabled in the playground.');
      return new Response(files[name], {
        headers: { 'Content-Type': contentTypes[name.split('.').pop()] ?? 'application/octet-stream' },
      });
    };
    const [{ loadPyodide }, { default: createPyodideModule }] = await Promise.all([
      importModule(files['pyodide.mjs']),
      importModule(files['pyodide.asm.mjs']),
    ]);
    const python = await loadPyodide({
      // Only used to build file names for the fetch above.
      indexURL: 'https://playground.invalid/',
      createPyodideModule,
      stdout: (line) => send('output', line),
      stderr: (line) => send('output', line),
    });
    send('ready');
    await python.runPythonAsync(code);
    send('done');
  } catch (error) {
    // Drop the interpreter's own frames so the traceback starts in the reader's code.
    send(
      'error',
      String(error.message ?? error)
        .trim()
        .replace(/^Traceback[^\n]*\n[\s\S]*?(?= {2}File "<exec>")/, 'Traceback (most recent call last):\n'),
    );
  }
});
