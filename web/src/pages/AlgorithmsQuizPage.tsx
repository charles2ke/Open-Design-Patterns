import { QuizGame } from '../components/QuizGame';
import { algorithmsQuizQuestions } from '../data/quizzes/algorithms';

export function AlgorithmsQuizPage() {
  return (
    <QuizGame
      quizId="algorithms"
      title="Who Wants to Be an Algorithms Ace?"
      subtitle="A millionaire-style challenge about algorithms and data structures."
      ariaLabel="Algorithms and data structures quiz"
      cheer="Congratulations, Algorithms Ace!"
      questions={algorithmsQuizQuestions}
    />
  );
}
