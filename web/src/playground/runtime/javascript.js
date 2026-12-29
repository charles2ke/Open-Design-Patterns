// Runs inside a worker in the sandboxed iframe. Reports console output, then `done` or `error`.
const send = (type, text = '') => postMessage({ type, text });

function inspect(value, depth = 0, seen = []) {
  if (typeof value === 'string') return depth === 0 ? value : `'${value}'`;
  if (typeof value === 'bigint') return `${value}n`;
  if (typeof value === 'function') return `[Function ${value.name || 'anonymous'}]`;
  if (typeof value !== 'object' || value === null) return String(value);
  if (value instanceof Error) return `${value.name}: ${value.message}`;
  if (value instanceof Date) {
    return Number.isNaN(value.getTime()) ? 'Invalid Date' : value.toISOString();
  }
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
const pending = new Map();
let onIdle = () => {};
const remove = (id) => {
  if (pending.delete(id) && pending.size === 0) onIdle();
};
const startTimeout = globalThis.setTimeout;
const stopTimeout = globalThis.clearTimeout;
const startInterval = globalThis.setInterval;
const stopInterval = globalThis.clearInterval;
globalThis.setTimeout = (callback, delay, ...values) => {
  let id;
  id = startTimeout(async () => {
    const timer = pending.get(id);
    if (!timer) return;
    timer.running += 1;
    try {
      await callback(...values);
    } catch (error) {
      fail(error);
    } finally {
      timer.running -= 1;
      if ((!timer.interval || timer.cleared) && timer.running === 0) remove(id);
    }
  }, delay);
  pending.set(id, { interval: false, running: 0, cleared: false });
  return id;
};
const clearTimer = (id, clear) => {
  clear(id);
  const timer = pending.get(id);
  if (!timer) return;
  timer.cleared = true;
  if (timer.running === 0) remove(id);
};
globalThis.clearTimeout = (id) => clearTimer(id, stopTimeout);
globalThis.setInterval = (callback, delay, ...values) => {
  let id;
  id = startInterval(async () => {
    const timer = pending.get(id);
    if (!timer || timer.cleared) return;
    timer.running += 1;
    try {
      await callback(...values);
    } catch (error) {
      fail(error);
    } finally {
      timer.running -= 1;
      if (timer.cleared && timer.running === 0) remove(id);
    }
  }, delay);
  pending.set(id, { interval: true, running: 0, cleared: false });
  return id;
};
globalThis.clearInterval = (id) => clearTimer(id, stopInterval);

let failed = false;
const fail = (error) => {
  failed = true;
  send('error', inspect(error));
};
addEventListener('unhandledrejection', (event) => fail(event.reason));

addEventListener('message', async ({ data }) => {
  send('ready');
  try {
    const AsyncFunction = (async () => {}).constructor;
    await new AsyncFunction(`"use strict";\n${data.code}`)();
    await new Promise((resolve) => startTimeout(resolve, 0));
    while (pending.size > 0) {
      await new Promise((resolve) => {
        onIdle = resolve;
      });
      await new Promise((resolve) => startTimeout(resolve, 0));
    }
    if (!failed) send('done');
  } catch (error) {
    fail(error);
  }
});
