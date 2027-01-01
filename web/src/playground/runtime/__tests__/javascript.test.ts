import { runInNewContext } from 'node:vm';
import javascriptWorker from '../javascript.js?raw';

interface WorkerMessage {
  type: string;
  text: string;
}

function run(code: string) {
  const listeners: Record<string, (event: { data?: { code: string }; reason?: unknown }) => void> = {};
  const messages: WorkerMessage[] = [];

  runInNewContext(javascriptWorker, {
    addEventListener: (type: string, listener: typeof listeners[string]) => {
      listeners[type] = listener;
    },
    postMessage: (message: WorkerMessage) => messages.push(message),
    setTimeout,
    clearTimeout,
    setInterval,
    clearInterval,
  });
  listeners.message({ data: { code } });

  return { listeners, messages };
}

async function waitForTerminalMessage(messages: WorkerMessage[]) {
  await new Promise<void>((resolve, reject) => {
    const deadline = Date.now() + 1000;
    const check = () => {
      if (messages.some(({ type }) => type === 'done' || type === 'error')) {
        resolve();
      } else if (Date.now() >= deadline) {
        reject(new Error('Worker did not finish'));
      } else {
        setTimeout(check, 1);
      }
    };
    check();
  });
}

describe('JavaScript playground worker', () => {
  it('prints invalid dates without aborting the program', async () => {
    const { messages } = run("console.log(new Date('nope'))");
    await waitForTerminalMessage(messages);

    expect(messages).toEqual([
      { type: 'ready', text: '' },
      { type: 'output', text: 'Invalid Date' },
      { type: 'done', text: '' },
    ]);
  });

  it('waits for async timer callbacks before reporting completion', async () => {
    const { messages } = run(
      "setTimeout(async () => { await Promise.resolve(); await Promise.resolve(); console.log('late') }, 0)",
    );
    await waitForTerminalMessage(messages);

    expect(messages.map(({ type }) => type)).toEqual(['ready', 'output', 'done']);
    expect(messages[1].text).toBe('late');
  });

  it('reports async timer callback rejections before completion', async () => {
    const { messages } = run(
      "setTimeout(async () => { await Promise.reject(new Error('timer rejection')) }, 0)",
    );
    await waitForTerminalMessage(messages);

    expect(messages.map(({ type }) => type)).toEqual(['ready', 'error']);
    expect(messages[1].text).toContain('timer rejection');
  });

  it.each(['clearInterval', 'clearTimeout'])(
    'keeps a self-clearing interval pending when cancelled with %s',
    async (clear) => {
      const { messages } = run(
        `let id; id = setInterval(() => { console.log('tick'); ${clear}(id) }, 0)`,
      );
      await waitForTerminalMessage(messages);

      expect(messages.map(({ type }) => type)).toEqual(['ready', 'output', 'done']);
      expect(messages[1].text).toBe('tick');
    },
  );

  it('does not report success after an error is reported', async () => {
    const { listeners, messages } = run('');
    listeners.unhandledrejection({ reason: new Error('late rejection') });
    await new Promise((resolve) => setTimeout(resolve, 10));

    expect(messages.map(({ type }) => type)).toEqual(['ready', 'error']);
  });
});
