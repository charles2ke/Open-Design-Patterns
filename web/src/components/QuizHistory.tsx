import { QUIZZES, QUIZ_OUTCOMES, type QuizResult } from '../progress/progress';

interface QuizHistoryProps {
  /** Oldest first. */
  results: QuizResult[];
}

const RECENT_COUNT = 20;

export function QuizHistory({ results }: QuizHistoryProps) {
  return (
    <section className="pattern-detail__section" aria-labelledby="quiz-history-title">
      <h2 id="quiz-history-title">Quiz history</h2>
      {results.length === 0 ? (
        <p>No finished quizzes yet.</p>
      ) : (
        <>
          <ul>
            {Object.entries(QUIZZES).map(([id, name]) => {
              const scores = results.filter(({ quiz }) => quiz === id);
              const best = Math.max(0, ...scores.map(({ correct }) => correct));
              return (
                <li key={id}>
                  {name}:{' '}
                  {scores.length === 0
                    ? 'not played'
                    : `best score ${best}, games played: ${scores.length}`}
                </li>
              );
            })}
          </ul>
          <div className="table-scroll" role="region" aria-label="Recent quiz results" tabIndex={0}>
            <table>
              <thead>
                <tr>
                  <th scope="col">Finished</th>
                  <th scope="col">Quiz</th>
                  <th scope="col">Correct</th>
                  <th scope="col">Result</th>
                </tr>
              </thead>
              <tbody>
                {results
                  .slice(-RECENT_COUNT)
                  .reverse()
                  .map(({ quiz, outcome, correct, total, finishedAt }) => (
                    <tr key={finishedAt}>
                      <td>{new Date(finishedAt).toLocaleString()}</td>
                      <td>{QUIZZES[quiz]}</td>
                      <td>
                        {correct} of {total}
                      </td>
                      <td>{QUIZ_OUTCOMES[outcome]}</td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </section>
  );
}
