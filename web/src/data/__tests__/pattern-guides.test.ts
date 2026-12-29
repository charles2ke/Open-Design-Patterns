import { describe, expect, it } from 'vitest';
import type { PatternGuide } from '../../types/pattern-guide';
import { layoutDiagram, type Line, type Rect } from '../../utils/diagramLayout';
import { patternTitles } from '../../i18n/messages';
import { architecturePatterns } from '../architecture';
import { findPatternGuide, patternGuides } from '../pattern-guides';
import { patterns } from '../patterns';
import { findTopic } from '../topics';

const guides: [string, PatternGuide][] = [
  ...patternGuides.map((guide): [string, PatternGuide] => [`patterns/${guide.slug}`, guide]),
  ...architecturePatterns.map((guide): [string, PatternGuide] => [
    `architecture/${guide.slug}`,
    guide,
  ]),
];

/** Widest monospace text that fits in a box at the diagram's font size. */
const MAX_MEMBER_LENGTH = 25;
const MAX_NAME_LENGTH = 23;

function crosses(line: Line, box: Rect): boolean {
  return Array.from({ length: 99 }, (_, index) => (index + 1) / 100).some((ratio) => {
    const x = line.x1 + (line.x2 - line.x1) * ratio;
    const y = line.y1 + (line.y2 - line.y1) * ratio;
    return x > box.x && x < box.x + box.width && y > box.y && y < box.y + box.height;
  });
}

describe('pattern guides', () => {
  it('covers every GoF pattern exactly once', () => {
    expect(patternGuides.map(({ slug }) => slug).sort()).toEqual(
      patterns.map(({ slug }) => slug).sort(),
    );
    expect(findPatternGuide('unknown')).toBeUndefined();
  });

  it('translates every pattern title', () => {
    for (const titles of Object.values(patternTitles)) {
      expect(Object.keys(titles).sort()).toEqual(patterns.map(({ slug }) => slug).sort());
    }
  });

  it.each(guides)('%s fills every section', (key, guide) => {
    expect(guide.problem).not.toBe('');
    expect(guide.solution).not.toBe('');
    expect(guide.pseudocode).not.toBe('');
    expect(guide.steps.length).toBeGreaterThanOrEqual(3);
    expect(guide.misuse.length).toBeGreaterThanOrEqual(1);
    expect(guide.caseStudies.length).toBeGreaterThanOrEqual(1);
    for (const { better } of guide.misuse) {
      expect(better === undefined || (better !== key && findTopic(better))).toBeTruthy();
    }
    for (const { url } of guide.caseStudies) {
      expect(url).toMatch(/^https:\/\//);
    }
  });

  it.each(guides)('%s has a readable structure diagram', (_key, { structure }) => {
    const { boxes, links } = layoutDiagram(structure);

    expect(new Set(boxes.map(({ at }) => at.join())).size).toBe(boxes.length);
    expect(new Set(boxes.map(({ name }) => name)).size).toBe(boxes.length);
    for (const { name, members = [] } of boxes) {
      expect(name.length, name).toBeLessThanOrEqual(MAX_NAME_LENGTH);
      for (const member of members) {
        expect(member.length, member).toBeLessThanOrEqual(MAX_MEMBER_LENGTH);
      }
      expect(links.some(({ from, to }) => name === from || name === to), name).toBe(true);
    }
    for (const link of links) {
      const crossed = boxes.filter((box) => crosses(link, box)).map(({ name }) => name);
      expect(crossed, `${link.from} to ${link.to}`).toEqual([]);
    }
  });

  it('rejects a link to a box that does not exist', () => {
    expect(() =>
      layoutDiagram({
        boxes: [{ name: 'A', at: [0, 0] }],
        links: [{ from: 'A', to: 'B', kind: 'uses' }],
      }),
    ).toThrow('Structure link A to B names an unknown box.');
  });
});
