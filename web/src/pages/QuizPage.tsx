import { QuizGame } from '../components/QuizGame';
import { patternQuizQuestions } from '../data/quizzes/patterns';

export function QuizPage() {
  return (
    <QuizGame
      quizId="patterns"
      title="Who Wants to Be a Pattern Architect?"
      subtitle="A modern millionaire-style challenge about design patterns."
      ariaLabel="Design patterns quiz"
      cheer="Congratulations, Pattern Architect!"
      questions={patternQuizQuestions}
    />
  );
}
