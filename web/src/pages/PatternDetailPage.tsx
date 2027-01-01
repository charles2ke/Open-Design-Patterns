import { Header } from '../components/Header';
import { PatternArticle } from '../components/detail/PatternArticle';
import { PatternTitle, Text } from '../components/Text';
import { patterns as allPatterns } from '../data/patterns';
import { findPatternDetail } from '../data/pattern-details';
import { findPatternExample } from '../data/pattern-examples';
import { findPatternGuide } from '../data/pattern-guides';
import { patternDetailHash } from '../routes';
import type { Pattern } from '../types/pattern';

interface PatternDetailPageProps {
  slug: string;
  /** Injectable for tests; defaults to the full GoF catalog. */
  source?: Pattern[];
}

const backLink = (
  <a className="page-link" href="#/">
    <Text id="detail.back" />
  </a>
);

export function PatternDetailPage({ slug, source = allPatterns }: PatternDetailPageProps) {
  const pattern = source.find((candidate) => candidate.slug === slug);
  const detail = findPatternDetail(slug);
  const guide = findPatternGuide(slug);

  if (!pattern || !detail || !guide) {
    return (
      <main className="pattern-detail">
        <Header
          title="Pattern not found"
          subtitle="That pattern is not part of the Gang of Four catalog."
        />
        {backLink}
      </main>
    );
  }

  const related = detail.related
    .map((relatedSlug) => source.find((item) => item.slug === relatedSlug))
    .filter((item): item is Pattern => item !== undefined);

  return (
    <PatternArticle
      content={{ ...pattern, ...detail, ...guide }}
      topic={`patterns/${slug}`}
      backLink={backLink}
      title={<PatternTitle pattern={pattern} />}
      example={findPatternExample(slug)}
      related={related.map((item) => ({ href: patternDetailHash(item.slug), name: item.name }))}
    />
  );
}
