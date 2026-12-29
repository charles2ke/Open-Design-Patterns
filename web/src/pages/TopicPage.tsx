import { useState } from 'react';
import { EmptyState } from '../components/EmptyState';
import { Header } from '../components/Header';
import { SearchBar } from '../components/SearchBar';
import { Text } from '../components/Text';
import { TopicList } from '../components/TopicList';
import { CatalogArticle } from '../components/detail/CatalogArticle';
import { PatternArticle } from '../components/detail/PatternArticle';
import { architecturePatterns } from '../data/architecture';
import { codeSmells } from '../data/code-smells';
import { refactorings } from '../data/refactorings';
import { SECTIONS, findTopics, topicsInSection, topicHash, type Topic } from '../data/topics';
import { useTranslation } from '../i18n/useTranslation';
import type { CatalogPage } from '../routes';
import { searchTopics } from '../utils/searchTopics';

const SUBTITLES: Record<CatalogPage, string> = {
  architecture: 'Patterns for organising whole systems, their data and their failures.',
  'code-smells': 'Signs that code is hard to change, and what to do about each.',
  refactoring: 'Small, safe steps that improve the structure of code without changing what it does.',
};

interface TopicPageProps {
  section: CatalogPage;
  /** Empty on the overview of the section. */
  slug: string;
}

function toLinks(topics: Topic[]) {
  return topics.map(({ key, name }) => ({ href: topicHash(key), name }));
}

function BackLink({ section }: { section: CatalogPage }) {
  const { t } = useTranslation();
  return (
    <a className="page-link" href={`#/${section}`}>
      <Text id="detail.backTo" values={{ section: t(SECTIONS[section]) }} />
    </a>
  );
}

function TopicIndex({ section }: { section: CatalogPage }) {
  const { t } = useTranslation();
  const [query, setQuery] = useState('');
  const all = topicsInSection(section);
  const visible = searchTopics(all, query);
  const groups = [...new Set(visible.map(({ group }) => group))];

  return (
    <main className="index-page">
      <header className="header">
        <h1>
          <Text id={SECTIONS[section]} />
        </h1>
        <p className="header__subtitle">{SUBTITLES[section]}</p>
      </header>
      <SearchBar
        value={query}
        onChange={setQuery}
        label={<Text id="topics.search" />}
        id="topic-search"
        placeholder={t('topics.placeholder')}
      />
      <p className="index-page__count" role="status">
        <Text id="topics.count" values={{ visible: visible.length, total: all.length }} />
      </p>
      {visible.length === 0 ? (
        <EmptyState onReset={() => setQuery('')} message={<Text id="topics.empty" />} />
      ) : (
        groups.map((group) => (
          <section key={group} className="topic-group">
            <h2>{group}</h2>
            <TopicList topics={visible.filter((topic) => topic.group === group)} />
          </section>
        ))
      )}
    </main>
  );
}

function NotFound({ section }: { section: CatalogPage }) {
  return (
    <main className="pattern-detail">
      <Header
        title="Topic not found"
        subtitle="That address does not match any topic in this section."
      />
      <BackLink section={section} />
    </main>
  );
}

function ArchitectureArticle({ slug }: { slug: string }) {
  const pattern = architecturePatterns.find((item) => item.slug === slug);

  if (!pattern) {
    return <NotFound section="architecture" />;
  }
  return (
    <PatternArticle
      content={pattern}
      topic={`architecture/${slug}`}
      backLink={<BackLink section="architecture" />}
      title={pattern.name}
      example={{ snippets: { typescript: pattern.typescript } }}
      related={toLinks(findTopics(pattern.related))}
    />
  );
}

function SmellArticle({ slug }: { slug: string }) {
  const smell = codeSmells.find((item) => item.slug === slug);

  if (!smell) {
    return <NotFound section="code-smells" />;
  }
  return (
    <CatalogArticle
      entry={smell}
      topic={`code-smells/${slug}`}
      backLink={<BackLink section="code-smells" />}
      signsTitle="detail.signs"
      stepsTitle="detail.fix"
      related={toLinks(findTopics(smell.related))}
    />
  );
}

function RefactoringArticle({ slug }: { slug: string }) {
  const refactoring = refactorings.find((item) => item.slug === slug);

  if (!refactoring) {
    return <NotFound section="refactoring" />;
  }
  const topic = `refactoring/${slug}`;
  // Smells name their refactorings; the way back is derived so the two cannot disagree.
  const smells = codeSmells
    .filter(({ related }) => related.includes(topic))
    .map((smell) => `code-smells/${smell.slug}`);
  return (
    <CatalogArticle
      entry={refactoring}
      topic={topic}
      backLink={<BackLink section="refactoring" />}
      signsTitle="detail.when"
      stepsTitle="detail.steps"
      related={toLinks(findTopics([...new Set([...refactoring.related, ...smells])]))}
    />
  );
}

const ARTICLES = {
  architecture: ArchitectureArticle,
  'code-smells': SmellArticle,
  refactoring: RefactoringArticle,
};

export function TopicPage({ section, slug }: TopicPageProps) {
  if (slug === '') {
    return <TopicIndex section={section} />;
  }
  const Article = ARTICLES[section];
  return <Article slug={slug} />;
}
