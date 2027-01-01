import type { ReactNode } from 'react';
import type { MessageKey } from '../../i18n/messages';
import type { CatalogEntry } from '../../types/catalog-entry';
import { ProgressButtons } from '../ProgressButtons';
import { PatternArticleHeader } from './PatternArticleHeader';
import { CodeBlock, DetailSection, ListSection, RelatedSection, StepsSection } from './sections';

interface CatalogArticleProps {
  entry: CatalogEntry;
  topic: string;
  backLink: ReactNode;
  /** Heading above the signs, such as "How to spot it". */
  signsTitle: MessageKey;
  stepsTitle: MessageKey;
  related: { href: string; name: string }[];
}

/** A code smell or a refactoring, in the same order of sections as a pattern page. */
export function CatalogArticle({
  entry,
  topic,
  backLink,
  signsTitle,
  stepsTitle,
  related,
}: CatalogArticleProps) {
  return (
    <main className="pattern-detail">
      {backLink}
      <PatternArticleHeader title={entry.name} intent={entry.summary} category={entry.group} />
      <ProgressButtons topic={topic} />

      <DetailSection id="signs" title={signsTitle}>
        <ul>
          {entry.signs.map((sign) => (
            <li key={sign}>{sign}</li>
          ))}
        </ul>
        <p>
          <strong>Leave it alone when:</strong> {entry.leaveWhen}
        </p>
      </DetailSection>

      <DetailSection id="problem" title="detail.problem">
        <p>
          <strong>Problem:</strong> {entry.problem}
        </p>
        <p>
          <strong>Solution:</strong> {entry.solution}
        </p>
      </DetailSection>

      <DetailSection id="examples" title="detail.beforeAfter">
        <h3>Before</h3>
        <CodeBlock label="Code before" code={entry.before} />
        <h3>After</h3>
        <CodeBlock label="Code after" code={entry.after} />
      </DetailSection>

      <StepsSection title={stepsTitle} steps={entry.steps} />
      <ListSection id="pitfalls" title="detail.pitfalls" items={entry.pitfalls} />
      <RelatedSection title="detail.relatedTopics" links={related} />
    </main>
  );
}
