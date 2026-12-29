import { describe, expect, it } from 'vitest';
import {
  EXAMPLE_LANGUAGES,
  findPatternExample,
  patternExamples,
} from '../pattern-examples';
import { patterns } from '../patterns';
import ts from 'typescript';

function runTypeScript(source: string): string[] {
  const output: string[] = [];
  const javascript = ts.transpile(source, { target: ts.ScriptTarget.ES2022 });
  new Function('console', javascript)({
    log: (value: string) => output.push(value),
  });
  return output;
}

describe('pattern examples dataset', () => {
  it('references known patterns only', () => {
    const slugs = new Set(patterns.map((pattern) => pattern.slug));

    for (const example of patternExamples) {
      expect(slugs.has(example.slug)).toBe(true);
    }
  });

  it('covers every catalog pattern in catalog order', () => {
    expect(patternExamples.map((example) => example.slug)).toEqual(
      patterns.map((pattern) => pattern.slug),
    );
  });

  it('provides a snippet for every supported language', () => {
    for (const example of patternExamples) {
      for (const language of EXAMPLE_LANGUAGES) {
        expect(example.snippets[language.id].length).toBeGreaterThan(0);
      }
    }
  });

  it('describes each language with a label and Markdown fence', () => {
    for (const language of EXAMPLE_LANGUAGES) {
      expect(language.label.length).toBeGreaterThan(0);
      expect(language.fence.length).toBeGreaterThan(0);
    }
  });

  it('looks examples up by slug', () => {
    expect(findPatternExample('observer')?.snippets.python).toContain(
      'class Subject',
    );
    expect(findPatternExample('singleton')?.snippets.go).toContain('sync.Once');
    expect(findPatternExample('not-a-pattern')).toBeUndefined();
  });

  it('undoes an empty command without removing existing document text', () => {
    const source = findPatternExample('command')?.snippets.typescript ?? '';
    const output = runTypeScript(
      `${source}\nhistory.run(new AppendText(page, "")); history.undo(); console.log(page.text);`,
    );

    expect(output.at(-1)).toBe('Hello');
  });

  it('exports HTML table cells as text without changing the table structure', () => {
    const source = findPatternExample('template-method')?.snippets.typescript ?? '';
    const cells = ['</td><td>extra', '<img src=x onerror=alert(1)>', '&lt; & >', 'normal'];
    const output = runTypeScript(
      `${source}\nconsole.log(new HtmlExporter().export([${JSON.stringify(cells)}]));`,
    );
    const document = new DOMParser().parseFromString(output.at(-1) ?? '', 'text/html');
    const renderedCells = [...document.querySelectorAll('td')];

    expect(renderedCells.map((cell) => cell.textContent)).toEqual(cells);
    expect(document.querySelector('img')).toBeNull();
  });
});
