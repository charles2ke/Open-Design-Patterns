import type { ArchitecturePattern } from '../../types/architecture-pattern';
import { distributedPatterns } from './distributed';
import { structurePatterns } from './structure';

export const architecturePatterns: ArchitecturePattern[] = [
  ...structurePatterns,
  ...distributedPatterns,
];
