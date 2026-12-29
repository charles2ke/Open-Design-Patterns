import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { Playground } from '../Playground';
import { runInSandbox, type RunCallbacks, type RunnableLanguage } from '../../playground/sandbox';

vi.mock('../../playground/sandbox', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../../playground/sandbox')>()),
  runInSandbox: vi.fn(),
}));

const stop = vi.fn();
let run: RunCallbacks;

function Harness({ language = 'typescript' }: { language?: RunnableLanguage }) {
  const [code, setCode] = useState('original');
  return (
    <Playground
      language={language}
      label="Demo"
      source="original"
      code={code}
      onCodeChange={setCode}
    />
  );
}

describe('Playground', () => {
  beforeEach(() => {
    stop.mockClear();
    vi.mocked(runInSandbox).mockImplementation((_language, _code, callbacks) => {
      run = callbacks;
      return stop;
    });
  });

  it('runs the edited code, shows its output, then resets', async () => {
    const user = userEvent.setup();
    render(<Harness />);
    const editor = screen.getByRole('textbox', { name: 'Edit the Demo example' });

    await user.clear(editor);
    await user.type(editor, 'edited');
    await user.click(screen.getByRole('button', { name: 'Run' }));
    expect(runInSandbox).toHaveBeenLastCalledWith('typescript', 'edited', expect.anything());

    act(() => run.onStart());
    expect(screen.getByRole('status')).toHaveTextContent('Running…');
    act(() => {
      run.onOutput('hello');
      run.onEnd({ status: 'done' });
    });
    expect(screen.getByRole('log')).toHaveTextContent('hello');
    expect(screen.getByRole('status')).toHaveTextContent('Finished.');

    await user.click(screen.getByRole('button', { name: 'Reset' }));
    expect(editor).toHaveValue('original');
    expect(screen.getByRole('log')).toBeEmptyDOMElement();
  });

  it.each([
    [{ status: 'done' }, 'Finished without printing anything.'],
    [{ status: 'error', message: 'boom' }, 'Stopped by an error.'],
    [{ status: 'timeout' }, 'did not finish within 10 seconds'],
    [{ status: 'load-timeout' }, 'runtime took too long to load'],
    [{ status: 'output-limit' }, 'printed more than 500 lines'],
  ] as const)('explains the result %o', async (result, message) => {
    render(<Harness language="python" />);
    await userEvent.click(screen.getByRole('button', { name: 'Run' }));
    expect(screen.getByRole('status')).toHaveTextContent('Loading Python');

    act(() => run.onEnd(result));

    expect(screen.getByRole('status')).toHaveTextContent(message);
    expect(screen.getByRole('log')).toHaveTextContent(result.status === 'error' ? 'boom' : '');
  });

  it('can be stopped, and stops when it is closed', async () => {
    const { unmount } = render(<Harness />);
    await userEvent.click(screen.getByRole('button', { name: 'Run' }));
    await userEvent.click(screen.getByRole('button', { name: 'Stop' }));

    expect(screen.getByRole('status')).toHaveTextContent('Stopped.');
    expect(stop).toHaveBeenCalledOnce();

    unmount();
    expect(stop).toHaveBeenCalledTimes(2);
  });
});
