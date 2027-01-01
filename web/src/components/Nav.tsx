import { useEffect, useRef, useState } from 'react';
import { ThemeToggle } from './ThemeToggle';
import { LanguageSelect } from './LanguageSelect';
import { Text } from './Text';
import type { MessageKey } from '../i18n/messages';
import { useTranslation } from '../i18n/useTranslation';
import {
  ALGORITHMS_DATA_STRUCTURES_HASH,
  ALGORITHMS_QUIZ_HASH,
  ARCHITECTURE_HASH,
  BEST_PRACTICES_HASH,
  BEST_PRACTICES_QUIZ_HASH,
  CHEAT_SHEET_HASH,
  CODE_SMELLS_HASH,
  FLASHCARDS_HASH,
  INTERVIEW_QUESTIONS_HASH,
  PATTERN_MAP_HASH,
  PROGRESS_HASH,
  QUIZ_HASH,
  REFACTORING_HASH,
  SYSTEM_DESIGN_HASH,
  type Page,
} from '../routes';

interface NavProps {
  currentPage: Page;
}

interface NavLink {
  page: Page;
  href: string;
  label: MessageKey;
}

interface NavGroup {
  id: string;
  label: MessageKey;
  links: NavLink[];
}

const LINKS: NavLink[] = [
  { page: 'index', href: '#/', label: 'nav.patterns' },
  { page: 'pattern-map', href: PATTERN_MAP_HASH, label: 'nav.map' },
  { page: 'architecture', href: ARCHITECTURE_HASH, label: 'nav.architecture' },
  { page: 'code-smells', href: CODE_SMELLS_HASH, label: 'nav.smells' },
  { page: 'refactoring', href: REFACTORING_HASH, label: 'nav.refactoring' },
  { page: 'best-practices', href: BEST_PRACTICES_HASH, label: 'nav.bestPractices' },
  {
    page: 'algorithms-data-structures',
    href: ALGORITHMS_DATA_STRUCTURES_HASH,
    label: 'nav.algorithms',
  },
  { page: 'interview-questions', href: INTERVIEW_QUESTIONS_HASH, label: 'nav.interview' },
  { page: 'system-design', href: SYSTEM_DESIGN_HASH, label: 'nav.systemDesign' },
];

const GROUPS: NavGroup[] = [
  {
    id: 'study',
    label: 'nav.study',
    links: [
      { page: 'progress', href: PROGRESS_HASH, label: 'nav.progress' },
      { page: 'flashcards', href: FLASHCARDS_HASH, label: 'nav.flashcards' },
      { page: 'cheat-sheet', href: CHEAT_SHEET_HASH, label: 'nav.cheatSheet' },
    ],
  },
  {
    id: 'quizzes',
    label: 'nav.quizzes',
    links: [
      { page: 'quiz', href: QUIZ_HASH, label: 'nav.quiz' },
      { page: 'algorithms-quiz', href: ALGORITHMS_QUIZ_HASH, label: 'nav.algorithmsQuiz' },
      {
        page: 'best-practices-quiz',
        href: BEST_PRACTICES_QUIZ_HASH,
        label: 'nav.bestPracticesQuiz',
      },
    ],
  },
];

export function Nav({ currentPage }: NavProps) {
  const { t } = useTranslation();
  const [isOpen, setIsOpen] = useState(false);
  const toggleRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!isOpen) return undefined;
    const handler = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsOpen(false);
        toggleRef.current?.focus();
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [isOpen]);

  const renderLink = (link: NavLink) => (
    <a
      key={link.page}
      href={link.href}
      className="main-nav__link"
      aria-current={currentPage === link.page ? 'page' : undefined}
      onClick={() => {
        setIsOpen(false);
        toggleRef.current?.focus();
      }}
    >
      <Text id={link.label} />
    </a>
  );

  return (
    <nav className="main-nav" aria-label="Site navigation">
      <button
        ref={toggleRef}
        type="button"
        className="main-nav__toggle"
        aria-expanded={isOpen}
        aria-controls="main-nav-menu"
        aria-label={t('nav.menu')}
        onClick={() => setIsOpen((open) => !open)}
      >
        <span className="main-nav__toggle-bars" aria-hidden="true">
          <span />
          <span />
          <span />
        </span>
      </button>
      <span className="main-nav__brand">Design Bible</span>
      <LanguageSelect />
      <ThemeToggle />
      <div id="main-nav-menu" className="main-nav__menu" hidden={!isOpen}>
        {LINKS.map((link) => renderLink(link))}
        {GROUPS.map((group) => (
          <div
            key={group.id}
            className="main-nav__group"
            role="group"
            aria-labelledby={`main-nav-group-${group.id}`}
          >
            <span className="main-nav__group-label" id={`main-nav-group-${group.id}`}>
              <Text id={group.label} />
            </span>
            {group.links.map((link) => renderLink(link))}
          </div>
        ))}
      </div>
    </nav>
  );
}
