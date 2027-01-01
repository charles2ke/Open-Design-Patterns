import { QuizGame } from '../components/QuizGame';
import { bestPracticesQuizQuestions } from '../data/quizzes/best-practices';

export function BestPracticesQuizPage() {
  return (
    <QuizGame
      quizId="best-practices"
      title="Who Wants to Be a Best Practices Pro?"
      subtitle="A millionaire-style challenge about engineering best practices."
      ariaLabel="Best practices quiz"
      cheer="Congratulations, Best Practices Pro!"
      questions={bestPracticesQuizQuestions}
    />
  );
}
