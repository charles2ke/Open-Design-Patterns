import type { QuizQuestion } from '../components/QuizGame';
import { codeSmells } from './code-smells';
import { architecturePatterns } from './architecture';
import { patterns } from './patterns';
import { algorithmsQuizQuestions } from './quizzes/algorithms';
import { bestPracticesQuizQuestions } from './quizzes/best-practices';
import { patternQuizQuestions } from './quizzes/patterns';
import { topicHash } from './topics';

export interface Flashcard {
  /** Stored with the review dates, so it must not change. */
  id: string;
  question: string;
  options?: string[];
  answer: string;
  explanation: string;
  /** Page to read when the answer was not known. */
  href?: string;
}

interface PatternLike {
  slug: string;
  name: string;
  intent: string;
  useWhen: string;
}

function fromPattern(section: string, { slug, name, intent, useWhen }: PatternLike): Flashcard {
  const key = `${section}/${slug}`;
  // Some intents contain the name of the pattern, which would give the answer away.
  const hiddenName = intent.replace(new RegExp(name, 'gi'), '…');
  return {
    id: key,
    question: `Which pattern is this? ${hiddenName}`,
    answer: name,
    explanation: `Use it when: ${useWhen}`,
    href: topicHash(key),
  };
}

function fromQuiz(quiz: string, questions: QuizQuestion[]): Flashcard[] {
  return questions.map(({ id, prompt, options, correctOptionId, hint }) => ({
    id: `quiz-${quiz}/${id}`,
    question: prompt,
    options: options.map(({ label }) => label),
    answer: options.find((option) => option.id === correctOptionId)!.label,
    explanation: hint,
  }));
}

export const DECKS = {
  'Design patterns': patterns.map((pattern) => fromPattern('patterns', pattern)),
  Architecture: architecturePatterns.map((pattern) => fromPattern('architecture', pattern)),
  'Code smells': codeSmells.map(({ slug, name, summary, solution }) => ({
    id: `code-smells/${slug}`,
    question: `Which code smell is this? ${summary}`,
    answer: name,
    explanation: `What to do: ${solution}`,
    href: topicHash(`code-smells/${slug}`),
  })),
  'Quiz questions': [
    ...fromQuiz('patterns', patternQuizQuestions),
    ...fromQuiz('algorithms', algorithmsQuizQuestions),
    ...fromQuiz('best-practices', bestPracticesQuizQuestions),
  ],
} satisfies Record<string, Flashcard[]>;

export type DeckName = keyof typeof DECKS;

export const DECK_NAMES = Object.keys(DECKS) as DeckName[];
