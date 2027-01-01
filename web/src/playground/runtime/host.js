// Runs inside the sandboxed iframe: starts one worker and relays its messages to the page.
addEventListener('message', ({ data, source }) => {
  if (source !== parent) return;
  const script = new Blob([data.worker], { type: 'text/javascript' });
  const worker = new Worker(URL.createObjectURL(script));
  worker.onmessage = (event) => parent.postMessage(event.data, '*');
  worker.onerror = (event) =>
    parent.postMessage({ type: 'error', text: event.message || 'The sandbox failed to start.' }, '*');
  worker.postMessage(data.payload, Object.values(data.payload.files));
});
