import { describe, expect, it } from 'vitest';
import { decisionResults } from '../decision-tree';
import { DECKS } from '../flashcards';
import { confusablePairs, neighbours, patternLinks } from '../pattern-map';
import { patterns } from '../patterns';

const slugs = patterns.map(({ slug }) => slug);

describe('decision tree', () => {
  it('leads to every GoF pattern exactly once', () => {
    expect(
      decisionResults()
        .map(({ slug }) => slug)
        .sort(),
    ).toEqual([...slugs].sort());
  });
});

describe('pattern map', () => {
  it('lists each link once and connects every pattern', () => {
    expect(new Set(patternLinks.map((link) => link.join())).size).toBe(patternLinks.length);
    for (const slug of slugs) {
      expect(neighbours(slug), slug).not.toEqual([]);
      expect(neighbours(slug)).not.toContain(slug);
    }
    expect(patternLinks.flat().filter((slug) => !slugs.includes(slug))).toEqual([]);
  });

  it('compares pairs of different patterns that exist', () => {
    const keys = confusablePairs.map((pair) => [...pair.patterns].sort().join());
    expect(new Set(keys).size).toBe(keys.length);
    for (const { patterns: pair } of confusablePairs) {
      expect(pair[0]).not.toBe(pair[1]);
      expect(pair.every((slug) => slugs.includes(slug))).toBe(true);
    }
  });
});

describe('flashcards', () => {
  it('have unique ids across all decks', () => {
    const ids = Object.values(DECKS).flatMap((cards) => cards.map(({ id }) => id));
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('do not give the answer away in the question', () => {
    for (const { question, answer } of DECKS['Design patterns']) {
      expect(question.toLowerCase()).not.toContain(answer.toLowerCase());
    }
  });
});
