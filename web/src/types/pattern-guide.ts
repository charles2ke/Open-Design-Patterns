/** Text that follows the same shape for every GoF and architecture pattern page. */
export interface StructureBox {
  name: string;
  /** Interfaces and abstract types are drawn dashed. */
  isAbstract?: boolean;
  members?: string[];
  /** Grid position as [column, row], both starting at 0. */
  at: [number, number];
}

/** `implements` also covers "extends". */
export type StructureLinkKind = 'uses' | 'holds' | 'creates' | 'implements';

export interface StructureLink {
  from: string;
  to: string;
  kind: StructureLinkKind;
}

export interface Structure {
  boxes: StructureBox[];
  links: StructureLink[];
}

/** An over-engineered or mistaken use of a pattern. */
export interface Misuse {
  name: string;
  /** How to recognise it. */
  symptom: string;
  instead: string;
  /** Topic key of a pattern that fits better, when there is one. */
  better?: string;
}

export interface CaseStudy {
  project: string;
  /** Source file or documentation where the pattern can be read. */
  url: string;
  note: string;
}

export interface PatternGuide {
  slug: string;
  problem: string;
  solution: string;
  structure: Structure;
  pseudocode: string;
  steps: string[];
  misuse: Misuse[];
  caseStudies: CaseStudy[];
}
