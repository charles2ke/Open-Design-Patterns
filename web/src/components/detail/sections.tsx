import type { ReactNode, Ref } from 'react';
import type { MessageKey } from '../../i18n/messages';
import { Text } from '../Text';

interface DetailSectionProps {
  id: string;
  title: MessageKey;
  children: ReactNode;
  /** Lets other sections move focus to this one. */
  headingRef?: Ref<HTMLHeadingElement>;
}

export function DetailSection({ id, title, children, headingRef }: DetailSectionProps) {
  const headingId = `detail-${id}-title`;

  return (
    <section className="pattern-detail__section" aria-labelledby={headingId}>
      <h2 id={headingId} ref={headingRef} tabIndex={headingRef ? -1 : undefined}>
        <Text id={title} />
      </h2>
      {children}
    </section>
  );
}

interface ListSectionProps {
  id: string;
  title: MessageKey;
  items: string[];
}

export function ListSection({ id, title, items }: ListSectionProps) {
  return (
    <DetailSection id={id} title={title}>
      <ul>
        {items.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
    </DetailSection>
  );
}

interface StepsSectionProps {
  title: MessageKey;
  steps: string[];
}

export function StepsSection({ title, steps }: StepsSectionProps) {
  return (
    <DetailSection id="steps" title={title}>
      <ol>
        {steps.map((step) => (
          <li key={step}>{step}</li>
        ))}
      </ol>
    </DetailSection>
  );
}

interface CodeBlockProps {
  label: string;
  code: string;
}

export function CodeBlock({ label, code }: CodeBlockProps) {
  return (
    <pre className="code-examples__code" role="region" aria-label={label} tabIndex={0}>
      <code>{code}</code>
    </pre>
  );
}

interface RelatedSectionProps {
  title: MessageKey;
  links: { href: string; name: string }[];
}

export function RelatedSection({ title, links }: RelatedSectionProps) {
  return (
    <DetailSection id="related" title={title}>
      <ul className="pattern-detail__related">
        {links.map(({ href, name }) => (
          <li key={href}>
            <a className="page-link" href={href}>
              {name}
            </a>
          </li>
        ))}
      </ul>
    </DetailSection>
  );
}
