import type { PatternDetail } from './pattern-detail';
import type { PatternGuide } from './pattern-guide';

export type ArchitectureGroup =
  | 'Code organisation'
  | 'Data and consistency'
  | 'Resilience';

/** Same content as a GoF pattern page, so both use one article component. */
export interface ArchitecturePattern extends PatternDetail, PatternGuide {
  slug: string;
  name: string;
  category: ArchitectureGroup;
  intent: string;
  useWhen: string;
  flow: string[];
  /** Topic keys, because these patterns relate to GoF patterns as well as to each other. */
  related: string[];
  /** Runs in the playground, so it must be synchronous and import nothing. */
  typescript: string;
}
