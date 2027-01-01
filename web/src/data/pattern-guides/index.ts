import type { PatternGuide } from '../../types/pattern-guide';
import { behavioralGuides } from './behavioral';
import { creationalGuides } from './creational';
import { structuralGuides } from './structural';

/** Problem, structure, steps, misuse and case studies for every pattern in `data/patterns.ts`. */
export const patternGuides: PatternGuide[] = [
  ...creationalGuides,
  ...structuralGuides,
  ...behavioralGuides,
];

export function findPatternGuide(slug: string): PatternGuide | undefined {
  return patternGuides.find((guide) => guide.slug === slug);
}
