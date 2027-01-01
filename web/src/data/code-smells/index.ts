import type { CatalogEntry } from '../../types/catalog-entry';
import { changeAndCouplingSmells } from './change-and-coupling';
import { sizeAndObjectSmells } from './size-and-objects';

export const codeSmells: CatalogEntry[] = [...sizeAndObjectSmells, ...changeAndCouplingSmells];
