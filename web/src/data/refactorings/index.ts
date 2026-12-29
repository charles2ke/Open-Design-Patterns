import type { CatalogEntry } from '../../types/catalog-entry';
import { behaviourRefactorings } from './behaviour';
import { structureRefactorings } from './structure';

/** Techniques in the six groups that are commonly used for them. */
export const refactorings: CatalogEntry[] = [...structureRefactorings, ...behaviourRefactorings];
