import hostSource from './runtime/host.js?raw';
import javascriptWorker from './runtime/javascript.js?raw';
import pythonWorker from './runtime/python.js?raw';

export type RunnableLanguage = 'typescript' | 'python';

export type RunResult =
  | { status: 'done' }
  | { status: 'error'; message: string }
  | { status: 'timeout' }
  | { status: 'load-timeout' }
  | { status: 'output-limit' };

export interface RunCallbacks {
  /** The runtime has loaded and the reader's code is now executing. */
  onStart: () => void;
  onOutput: (line: string) => void;
  /** Called exactly once, unless the run is stopped first. */
  onEnd: (result: RunResult) => void;
}

export const LOAD_SECONDS = 90;
export const RUN_SECONDS = 10;
export const MAX_OUTPUT_LINES = 500;
const MAX_LINE_LENGTH = 5000;

/**
 * No `allow-same-origin`, so the frame has an opaque origin and cannot reach this site's DOM or
 * storage. The policy also denies every network request, and workers inherit it.
 */
const SANDBOX_DOCUMENT = `<!doctype html>
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline' 'unsafe-eval' blob:; worker-src blob:">
<script>${hostSource}</script>`;

interface SandboxMessage {
  type: string;
  text: string;
}

/** Messages come from untrusted code, so their shape is checked before use. */
function toSandboxMessage(data: unknown): SandboxMessage | null {
  const candidate = data as Partial<SandboxMessage> | null;
  return typeof candidate?.type === 'string' && typeof candidate.text === 'string'
    ? (candidate as SandboxMessage)
    : null;
}

async function preparePayload(
  language: RunnableLanguage,
  code: string,
  signal: AbortSignal | undefined,
): Promise<{ code: string; files: Record<string, ArrayBuffer> } | null> {
  if (language === 'python') {
    const { fetchPyodideFiles } = await import('./pyodide-files');
    if (signal?.aborted) return null;
    return { code, files: await fetchPyodideFiles(signal) };
  }
  const { transpileTypeScript } = await import('./transpile');
  return { code: transpileTypeScript(code), files: {} };
}

/**
 * Runs untrusted code in a worker inside a sandboxed iframe. Nothing is sent to a server.
 * Returns a function that stops the run and discards the sandbox.
 */
export function runInSandbox(
  language: RunnableLanguage,
  source: string,
  { onStart, onOutput, onEnd }: RunCallbacks,
): () => void {
  const frame = document.createElement('iframe');
  const controller = language === 'python' ? new AbortController() : null;
  let timer = 0;
  let started = false;
  let stopped = false;
  let lines = 0;

  const stop = () => {
    stopped = true;
    controller?.abort();
    window.clearTimeout(timer);
    window.removeEventListener('message', handleMessage);
    frame.remove();
  };
  const end = (result: RunResult) => {
    if (stopped) return;
    stop();
    onEnd(result);
  };
  const limitTo = (seconds: number) => {
    window.clearTimeout(timer);
    timer = window.setTimeout(
      () => end({ status: started ? 'timeout' : 'load-timeout' }),
      seconds * 1000,
    );
  };

  function handleMessage(event: MessageEvent) {
    const message = event.source === frame.contentWindow ? toSandboxMessage(event.data) : null;
    switch (message?.type) {
      case 'ready':
        // Only the first one counts, or code could keep resetting its own time limit.
        if (!started) {
          started = true;
          limitTo(RUN_SECONDS);
          onStart();
        }
        break;
      case 'output':
        lines += 1;
        if (lines > MAX_OUTPUT_LINES) {
          end({ status: 'output-limit' });
        } else {
          onOutput(message.text.slice(0, MAX_LINE_LENGTH));
        }
        break;
      case 'error':
        end({ status: 'error', message: message.text.slice(0, MAX_LINE_LENGTH) });
        break;
      case 'done':
        end({ status: 'done' });
        break;
      default:
        break;
    }
  }

  limitTo(LOAD_SECONDS);
  preparePayload(language, source, controller?.signal).then(
    (payload) => {
      if (stopped || !payload) return;
      frame.hidden = true;
      frame.title = 'Code playground sandbox';
      frame.setAttribute('sandbox', 'allow-scripts');
      frame.srcdoc = SANDBOX_DOCUMENT;
      frame.addEventListener('load', () => {
        const worker = language === 'python' ? pythonWorker : javascriptWorker;
        // An opaque origin cannot be named as a target, hence '*'. Nothing here is private.
        frame.contentWindow!.postMessage({ worker, payload }, '*', Object.values(payload.files));
      });
      window.addEventListener('message', handleMessage);
      document.body.append(frame);
    },
    (error: Error) => end({ status: 'error', message: error.message }),
  );

  return stop;
}
