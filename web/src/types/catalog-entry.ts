/** One code smell or one refactoring technique. Both use the same page. */
export interface CatalogEntry {
  slug: string;
  name: string;
  group: string;
  summary: string;
  /** For a smell: how to recognise it. For a refactoring: when it helps. */
  signs: string[];
  problem: string;
  solution: string;
  /** When to leave the code as it is. */
  leaveWhen: string;
  steps: string[];
  pitfalls: string[];
  /** TypeScript that compiles on its own, checked by `scripts/verify-examples.ts`. */
  before: string;
  after: string;
  /** Topic keys. Smells list their refactorings; the reverse links are derived. */
  related: string[];
}
