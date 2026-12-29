// Runs inside a worker in the sandboxed iframe. Reports console output, then `done` or `error`.
const send = (type, text = '') => postMessage({ type, text });

function inspect(value, depth = 0, seen = []) {
  if (typeof value === 'string') return depth === 0 ? value : `'${value}'`;
  if (typeof value === 'bigint') return `${value}n`;
  if (typeof value === 'function') return `[Function ${value.name || 'anonymous'}]`;
  if (typeof value !== 'object' || value === null) return String(value);
  if (value instanceof Error) return `${value.name}: ${value.message}`;
  if (value instanceof Date) return value.toISOString();
  if (seen.includes(value)) return '[Circular]';
  if (depth > 4) return Array.isArray(value) ? '[Array]' : '[Object]';

  const nested = (item) => inspect(item, depth + 1, [...seen, value]);
  const wrap = (open, items, close) =>
    items.length === 0 ? open + close : `${open} ${items.join(', ')} ${close}`;

  if (Array.isArray(value)) return wrap('[', value.map(nested), ']');
  if (value instanceof Set) return wrap(`Set(${value.size}) {`, [...value].map(nested), '}');
  if (value instanceof Map) {
    const entries = [...value].map(([key, item]) => `${nested(key)} => ${nested(item)}`);
    return wrap(`Map(${value.size}) {`, entries, '}');
  }
  const name = value.constructor?.name;
  const prefix = name && name !== 'Object' ? `${name} ` : '';
  return prefix + wrap('{', Object.entries(value).map(([key, item]) => `${key}: ${nested(item)}`), '}');
}

for (const level of ['log', 'info', 'debug', 'warn', 'error']) {
  console[level] = (...values) => send('output', values.map((value) => inspect(value)).join(' '));
}

// Timers are counted so output they produce after the script's last line is still shown.
const pending = new Set();
let onIdle = () => {};
const settle = (id) => {
  if (pending.delete(id) && pending.size === 0) onIdle();
};
const startTimeout = globalThis.setTimeout;
const stopTimeout = globalThis.clearTimeout;
globalThis.setTimeout = (callback, delay, ...values) => {
  const id = startTimeout(() => {
    try {
      callback(...values);
    } finally {
      settle(id);
    }
  }, delay);
  pending.add(id);
  return id;
};
globalThis.clearTimeout = (id) => {
  stopTimeout(id);
  settle(id);
};

const fail = (error) => send('error', inspect(error));
addEventListener('unhandledrejection', (event) => fail(event.reason));

addEventListener('message', async ({ data }) => {
  send('ready');
  try {
    const AsyncFunction = (async () => {}).constructor;
    await new AsyncFunction(`"use strict";\n${data.code}`)();
    while (pending.size > 0) {
      await new Promise((resolve) => {
        onIdle = resolve;
      });
    }
    send('done');
  } catch (error) {
    fail(error);
  }
});
