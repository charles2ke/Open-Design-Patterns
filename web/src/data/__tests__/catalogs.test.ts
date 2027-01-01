import { describe, expect, it } from 'vitest';
import ts from 'typescript';
import { architecturePatterns } from '../architecture';
import { codeSmells } from '../code-smells';
import { patternLevel } from '../pattern-levels';
import { patterns } from '../patterns';
import { refactorings } from '../refactorings';
import { findTopic, findTopics, topics } from '../topics';

const withRelated: [string, string[]][] = [
  ...architecturePatterns.map(({ slug, related }): [string, string[]] => [
    `architecture/${slug}`,
    related,
  ]),
  ...codeSmells.map(({ slug, related }): [string, string[]] => [`code-smells/${slug}`, related]),
  ...refactorings.map(({ slug, related }): [string, string[]] => [`refactoring/${slug}`, related]),
];

describe('catalogues', () => {
  it('preserves the original invoice arithmetic when extracting the tax calculation', () => {
    const source = codeSmells.find(({ slug }) => slug === 'long-method')?.after ?? '';
    const javascript = ts.transpile(`${source}\nconsole.log(invoice([1.5], 'DE'));`, {
      target: ts.ScriptTarget.ES2022,
    });
    const output: string[] = [];
    new Function('console', javascript)({
      log: (value: string) => output.push(value),
    });

    expect(output).toEqual(['Total: 1.79']);
  });

  it('give every topic its own address', () => {
    expect(new Set(topics.map(({ key }) => key)).size).toBe(topics.length);
  });

  it.each(withRelated)('%s only names other topics that exist', (key, related) => {
    expect(new Set(related).size).toBe(related.length);
    expect(related).not.toContain(key);
    expect(related.filter((item) => !findTopic(item))).toEqual([]);
  });

  it('points every smell at a refactoring or a pattern', () => {
    for (const { slug, related } of codeSmells) {
      expect(related.length, slug).toBeGreaterThan(0);
    }
  });

  it.each([...codeSmells, ...refactorings])('$slug fills every section', (entry) => {
    for (const text of [entry.summary, entry.problem, entry.solution, entry.leaveWhen]) {
      expect(text).not.toBe('');
    }
    expect(entry.signs.length).toBeGreaterThan(0);
    expect(entry.steps.length).toBeGreaterThan(1);
    expect(entry.pitfalls.length).toBeGreaterThan(0);
    expect(entry.before).not.toBe(entry.after);
  });

  it('skips stored keys that no longer exist', () => {
    expect(findTopics(['patterns/gone', 'patterns/state']).map(({ name }) => name)).toEqual([
      'State',
    ]);
  });

  it('gives every pattern a level', () => {
    expect(patterns.filter(({ slug }) => patternLevel(slug) === undefined)).toEqual([]);
  });
});
