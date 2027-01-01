import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { CodeExamples, PlaygroundErrorBoundary } from '../CodeExamples';
import type { PatternExample } from '../../data/pattern-examples';

const example: PatternExample = {
  slug: 'demo',
  snippets: {
    csharp: 'var csharp = 1;',
    java: 'int java = 1;',
    react: 'const react = 1;',
    typescript: 'const typescript: number = 1;',
    python: 'python = 1',
    go: 'go := 1',
    rust: 'let rust = 1;',
  },
};

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('CodeExamples', () => {
  it('contains playground load failures and offers a reload', async () => {
    const user = userEvent.setup();
    function BrokenPlayground(): never {
      throw new Error('chunk unavailable');
    }
    const error = vi.spyOn(console, 'error').mockImplementation(() => {});
    const reload = vi.fn();
    vi.stubGlobal('location', { ...window.location, reload });
    render(
      <PlaygroundErrorBoundary>
        <BrokenPlayground />
      </PlaygroundErrorBoundary>,
    );

    expect(screen.getByRole('alert')).toHaveTextContent('The playground could not be loaded.');
    await user.click(screen.getByRole('button', { name: 'Reload page' }));
    expect(reload).toHaveBeenCalledTimes(1);
    error.mockRestore();
  });

  it('shows the first language by default', () => {
    render(<CodeExamples example={example} />);

    expect(screen.getByRole('tab', { selected: true })).toHaveTextContent('C#');
    expect(screen.getByRole('tabpanel')).toHaveTextContent('var csharp = 1;');
  });

  it('switches the snippet when another language is selected', async () => {
    const user = userEvent.setup();
    render(<CodeExamples example={example} />);

    await user.click(screen.getByRole('tab', { name: 'Rust' }));

    expect(screen.getByRole('tab', { selected: true })).toHaveTextContent(
      'Rust',
    );
    expect(screen.getByRole('tabpanel')).toHaveTextContent('let rust = 1;');
    expect(screen.getByRole('tab', { name: 'Rust' })).toHaveAttribute(
      'tabindex',
      '0',
    );
    expect(screen.getByRole('tab', { name: 'Go' })).toHaveAttribute(
      'tabindex',
      '-1',
    );
  });

  it('moves focus and selection with ArrowRight, ArrowLeft, Home, and End', async () => {
    const user = userEvent.setup();
    render(<CodeExamples example={example} />);

    const csharpTab = screen.getByRole('tab', { name: 'C#' });
    csharpTab.focus();

    await user.keyboard('{ArrowRight}');
    expect(screen.getByRole('tab', { name: 'Java' })).toHaveFocus();
    expect(screen.getByRole('tab', { name: 'Java' })).toHaveAttribute(
      'aria-selected',
      'true',
    );

    await user.keyboard('{ArrowLeft}');
    expect(screen.getByRole('tab', { name: 'C#' })).toHaveFocus();
    expect(screen.getByRole('tab', { name: 'C#' })).toHaveAttribute(
      'aria-selected',
      'true',
    );

    await user.keyboard('{ArrowLeft}');
    expect(screen.getByRole('tab', { name: 'Rust' })).toHaveFocus();
    expect(screen.getByRole('tab', { name: 'Rust' })).toHaveAttribute(
      'aria-selected',
      'true',
    );

    await user.keyboard('{ArrowRight}');
    expect(screen.getByRole('tab', { name: 'C#' })).toHaveFocus();

    await user.keyboard('{End}');
    expect(screen.getByRole('tab', { name: 'Rust' })).toHaveFocus();
    expect(screen.getByRole('tab', { name: 'Rust' })).toHaveAttribute(
      'aria-selected',
      'true',
    );

    await user.keyboard('{Home}');
    expect(screen.getByRole('tab', { name: 'C#' })).toHaveFocus();
    expect(screen.getByRole('tab', { name: 'C#' })).toHaveAttribute(
      'aria-selected',
      'true',
    );

    await user.keyboard('a');
    expect(screen.getByRole('tab', { name: 'C#' })).toHaveFocus();
    expect(screen.getByRole('tab', { name: 'C#' })).toHaveAttribute(
      'aria-selected',
      'true',
    );
  });

  it('opens an editor for runnable languages and keeps edits per language', async () => {
    const user = userEvent.setup();
    render(<CodeExamples example={example} />);
    expect(screen.queryByRole('button', { name: /Edit and run/ })).not.toBeInTheDocument();
    expect(screen.getByText(/C# examples are read-only/)).toBeInTheDocument();

    await user.click(screen.getByRole('tab', { name: 'TypeScript' }));
    await user.click(screen.getByRole('button', { name: /Edit and run/ }));
    const editor = await screen.findByRole('textbox', { name: 'Edit the TypeScript example' });
    await user.type(editor, ' // mine');

    await user.click(screen.getByRole('tab', { name: 'Python' }));
    expect(screen.getByRole('textbox')).toHaveValue('python = 1');
    await user.click(screen.getByRole('tab', { name: 'TypeScript' }));
    expect(screen.getByRole('textbox')).toHaveValue('const typescript: number = 1; // mine');

    await user.click(screen.getByRole('button', { name: 'Close playground' }));
    expect(screen.queryByRole('textbox')).not.toBeInTheDocument();
  });

  it('offers only the languages an example has', () => {
    render(<CodeExamples example={{ snippets: { typescript: 'const answer = 42;' } }} />);

    expect(screen.getByRole('tab', { name: 'TypeScript', selected: true })).toBeInTheDocument();
    expect(screen.getAllByRole('tab')).toHaveLength(1);
    expect(screen.getByText('const answer = 42;')).toBeInTheDocument();
  });
});
