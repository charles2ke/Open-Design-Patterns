import type { ReactNode } from 'react';
import type { PatternDetail } from '../../types/pattern-detail';
import type { PatternGuide } from '../../types/pattern-guide';
import { CodeExamples, type CodeExample } from '../CodeExamples';
import { ProgressButtons } from '../ProgressButtons';
import { PitfallsAndMisuse } from './PitfallsAndMisuse';
import { StructureDiagram } from './StructureDiagram';
import { CodeBlock, DetailSection, ListSection, RelatedSection, StepsSection } from './sections';

/** Everything a pattern page shows, for GoF and architecture patterns alike. */
export interface PatternArticleContent extends Omit<PatternDetail, 'related'>, PatternGuide {
  name: string;
  intent: string;
  category: string;
  useWhen: string;
  flow: string[];
}

interface PatternArticleProps {
  content: PatternArticleContent;
  /** Topic key for bookmarks and progress. */
  topic: string;
  backLink: ReactNode;
  title: ReactNode;
  example?: CodeExample;
  related: { href: string; name: string }[];
}

export function PatternArticle({
  content,
  topic,
  backLink,
  title,
  example,
  related,
}: PatternArticleProps) {
  return (
    <main className="pattern-detail">
      {backLink}
      <header className="header">
        <h1>{title}</h1>
        <p className="header__subtitle">{content.intent}</p>
      </header>
      <p className="pattern-detail__category">{content.category}</p>
      <ProgressButtons topic={topic} />

      <DetailSection id="problem" title="detail.problem">
        <p>
          <strong>Problem:</strong> {content.problem}
        </p>
        <p>
          <strong>Solution:</strong> {content.solution}
        </p>
      </DetailSection>

      <DetailSection id="usage" title="detail.when">
        <p>
          <strong>Use when:</strong> {content.useWhen}
        </p>
        <p>
          <strong>Avoid when:</strong> {content.whenNotToUse}
        </p>
        <p>
          <strong>Real world:</strong> {content.realWorld}
        </p>
      </DetailSection>

      <DetailSection id="structure" title="detail.structure">
        <StructureDiagram title={content.name} structure={content.structure} />
      </DetailSection>

      <DetailSection id="flow" title="detail.flow">
        <ol className="pattern-flow">
          {content.flow.map((step, index) => (
            <li className="pattern-flow__step" key={`${index}-${step}`}>
              <div className="pattern-flow__content">
                <span className="pattern-flow__marker" aria-hidden="true">
                  {index + 1}
                </span>
                <span>{step}</span>
              </div>
            </li>
          ))}
        </ol>
      </DetailSection>

      <DetailSection id="participants" title="detail.participants">
        <dl className="pattern-detail__participants">
          {content.participants.map((participant) => (
            <div key={participant.name}>
              <dt>{participant.name}</dt>
              <dd>{participant.role}</dd>
            </div>
          ))}
        </dl>
      </DetailSection>

      <DetailSection id="pseudocode" title="detail.pseudocode">
        <CodeBlock label="Pseudocode" code={content.pseudocode} />
      </DetailSection>

      <StepsSection title="detail.steps" steps={content.steps} />

      <div className="pattern-detail__trade-offs">
        <ListSection id="benefits" title="detail.benefits" items={content.pros} />
        <ListSection id="costs" title="detail.costs" items={content.cons} />
      </div>

      <PitfallsAndMisuse pitfalls={content.pitfalls} misuse={content.misuse} />

      {example ? (
        <DetailSection id="examples" title="detail.examples">
          <CodeExamples key={topic} example={example} />
        </DetailSection>
      ) : null}

      <DetailSection id="case-studies" title="detail.caseStudies">
        <ul>
          {content.caseStudies.map(({ project, url, note }) => (
            <li key={project}>
              <a className="page-link" href={url} target="_blank" rel="noreferrer">
                {project}
                <span className="visually-hidden"> (opens in a new tab)</span>
              </a>
              : {note}
            </li>
          ))}
        </ul>
      </DetailSection>

      <RelatedSection title="detail.related" links={related} />
    </main>
  );
}
