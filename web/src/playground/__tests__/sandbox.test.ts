import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { LOAD_SECONDS, MAX_OUTPUT_LINES, RUN_SECONDS, runInSandbox } from '../sandbox';

vi.mock('../pyodide-files', () => ({
  fetchPyodideFiles: vi.fn(async () => ({ 'pyodide.mjs': new ArrayBuffer(4) })),
}));

function callbacks() {
  return { onStart: vi.fn(), onOutput: vi.fn(), onEnd: vi.fn() };
}

async function sandboxFrame(): Promise<HTMLIFrameElement> {
  return vi.waitFor(() => {
    const frame = document.querySelector('iframe');
    if (!frame) throw new Error('No sandbox yet');
    return frame;
  });
}

function emit(frame: HTMLIFrameElement, data: unknown, source = frame.contentWindow) {
  window.dispatchEvent(new MessageEvent('message', { data, source }));
}

describe('runInSandbox', () => {
  beforeEach(() => vi.useFakeTimers({ shouldAdvanceTime: true }));
  afterEach(() => {
    vi.useRealTimers();
    document.querySelectorAll('iframe').forEach((frame) => frame.remove());
  });

  it('isolates the code and reports its output', async () => {
    const run = callbacks();
    runInSandbox('typescript', 'console.log(1 as number)', run);
    const frame = await sandboxFrame();

    expect(frame.getAttribute('sandbox')).toBe('allow-scripts');
    expect(frame.srcdoc).toContain("default-src 'none'");

    const post = vi.spyOn(frame.contentWindow!, 'postMessage').mockImplementation(() => {});
    frame.dispatchEvent(new Event('load'));
    expect(post).toHaveBeenCalledWith(
      expect.objectContaining({ payload: { code: 'console.log(1 )', files: {} } }),
      '*',
      [],
    );

    emit(frame, { type: 'ready', text: '' });
    emit(frame, { type: 'output', text: '1' });
    emit(frame, { type: 'done', text: '' });

    expect(run.onStart).toHaveBeenCalledOnce();
    expect(run.onOutput).toHaveBeenCalledExactlyOnceWith('1');
    expect(run.onEnd).toHaveBeenCalledExactlyOnceWith({ status: 'done' });
    expect(document.querySelector('iframe')).toBeNull();
  });

  it('transfers the Python runtime into the sandbox', async () => {
    const run = callbacks();
    runInSandbox('python', 'print(1)', run);
    const frame = await sandboxFrame();
    const post = vi.spyOn(frame.contentWindow!, 'postMessage').mockImplementation(() => {});
    frame.dispatchEvent(new Event('load'));

    expect(post.mock.calls[0]).toEqual([
      expect.objectContaining({ payload: expect.objectContaining({ code: 'print(1)' }) }),
      '*',
      [expect.any(ArrayBuffer)],
    ]);
  });

  it('ignores malformed messages, unknown types and other senders', async () => {
    const run = callbacks();
    const stop = runInSandbox('typescript', '', run);
    const frame = await sandboxFrame();

    emit(frame, null);
    emit(frame, { type: 'output', text: 5 });
    emit(frame, { type: 'surprise', text: '' });
    emit(frame, { type: 'output', text: 'forged' }, window);
    stop();

    expect(run.onOutput).not.toHaveBeenCalled();
    expect(run.onEnd).not.toHaveBeenCalled();
  });

  it('reports errors', async () => {
    const run = callbacks();
    runInSandbox('typescript', '', run);
    emit(await sandboxFrame(), { type: 'error', text: 'boom' });

    expect(run.onEnd).toHaveBeenCalledExactlyOnceWith({ status: 'error', message: 'boom' });
  });

  it('reports syntax errors without starting a sandbox', async () => {
    const run = callbacks();
    runInSandbox('typescript', 'const = ;', run);

    await vi.waitFor(() =>
      expect(run.onEnd).toHaveBeenCalledWith({ status: 'error', message: expect.any(String) }),
    );
    expect(document.querySelector('iframe')).toBeNull();
  });

  it('gives code a time limit that it cannot extend', async () => {
    const run = callbacks();
    runInSandbox('typescript', '', run);
    const frame = await sandboxFrame();

    emit(frame, { type: 'ready', text: '' });
    vi.advanceTimersByTime((RUN_SECONDS - 1) * 1000);
    emit(frame, { type: 'ready', text: '' });
    vi.advanceTimersByTime(1000);

    expect(run.onStart).toHaveBeenCalledOnce();
    expect(run.onEnd).toHaveBeenCalledExactlyOnceWith({ status: 'timeout' });
  });

  it('gives up when the runtime never loads', async () => {
    const run = callbacks();
    runInSandbox('typescript', '', run);
    await sandboxFrame();
    vi.advanceTimersByTime(LOAD_SECONDS * 1000);

    expect(run.onEnd).toHaveBeenCalledExactlyOnceWith({ status: 'load-timeout' });
    expect(run.onStart).not.toHaveBeenCalled();
  });

  it('aborts Python downloads when a run is stopped', async () => {
    const { fetchPyodideFiles } = await import('../pyodide-files');
    vi.mocked(fetchPyodideFiles).mockImplementation(
      (signal) =>
        new Promise<Record<string, ArrayBuffer>>((_, reject) => {
          signal?.addEventListener('abort', () => reject(new DOMException('Aborted', 'AbortError')));
        }),
    );
    vi.mocked(fetchPyodideFiles).mockClear();
    const run = callbacks();
    const stop = runInSandbox('python', 'print(1)', run);
    await vi.waitFor(() => expect(fetchPyodideFiles).toHaveBeenCalled());
    const signal = vi.mocked(fetchPyodideFiles).mock.calls.at(-1)?.[0];

    stop();

    expect(signal?.aborted).toBe(true);
    expect(run.onEnd).not.toHaveBeenCalled();
  });

  it('does not fetch Python files when stopped during the dynamic import', async () => {
    const { fetchPyodideFiles } = await import('../pyodide-files');
    vi.mocked(fetchPyodideFiles).mockClear();
    const run = callbacks();
    const stop = runInSandbox('python', 'print(1)', run);
    stop();
    await vi.advanceTimersByTimeAsync(100);

    expect(fetchPyodideFiles).not.toHaveBeenCalled();
  });

  it('stops code that floods the output', async () => {
    const run = callbacks();
    runInSandbox('typescript', '', run);
    const frame = await sandboxFrame();
    for (let line = 0; line <= MAX_OUTPUT_LINES; line += 1) {
      emit(frame, { type: 'output', text: 'spam' });
    }

    expect(run.onOutput).toHaveBeenCalledTimes(MAX_OUTPUT_LINES);
    expect(run.onEnd).toHaveBeenCalledExactlyOnceWith({ status: 'output-limit' });
  });

  it('does nothing once stopped, even while still preparing', async () => {
    const valid = callbacks();
    const invalid = callbacks();
    runInSandbox('typescript', '', valid)();
    runInSandbox('typescript', 'const = ;', invalid)();
    await vi.advanceTimersByTimeAsync(100);

    expect(document.querySelector('iframe')).toBeNull();
    expect(valid.onEnd).not.toHaveBeenCalled();
    expect(invalid.onEnd).not.toHaveBeenCalled();
  });
});
