import { Header } from '../components/Header';
import { ProgressData } from '../components/ProgressData';
import { QuizHistory } from '../components/QuizHistory';
import { SECTIONS, findTopic, topicHash, topicsInSection, type SectionId } from '../data/topics';
import { useProgress } from '../progress/progress';
import { isStorageAvailable } from '../utils/storage';

export function ProgressPage() {
  const { bookmarks, completed, quizResults } = useProgress();
  // Entries can outlive a renamed or removed topic, so unknown keys are skipped.
  const bookmarkedTopics = bookmarks.map(findTopic).filter((topic) => topic !== undefined);

  return (
    <main className="pattern-detail">
      <Header
        title="My Progress"
        subtitle="Saved in this browser only. Nothing is sent to a server."
      />
      {isStorageAvailable() ? null : (
        <p className="notice" role="alert">
          This browser is blocking storage, so progress is lost when you close the page.
        </p>
      )}

      <section className="pattern-detail__section" aria-labelledby="progress-learned-title">
        <h2 id="progress-learned-title">Learned</h2>
        <ul className="progress-list">
          {Object.entries(SECTIONS).map(([id, name]) => {
            const sectionTopics = topicsInSection(id as SectionId);
            const learned = sectionTopics.filter(({ key }) => completed.includes(key)).length;
            return (
              <li key={id}>
                <label className="progress-list__item">
                  <span>
                    {name}: {learned} of {sectionTopics.length}
                  </span>
                  <progress value={learned} max={sectionTopics.length} />
                </label>
              </li>
            );
          })}
        </ul>
      </section>

      <section className="pattern-detail__section" aria-labelledby="progress-bookmarks-title">
        <h2 id="progress-bookmarks-title">Bookmarks</h2>
        {bookmarkedTopics.length === 0 ? (
          <p>No bookmarks yet. Use the Bookmark button on any pattern page.</p>
        ) : (
          <ul className="pattern-detail__related">
            {bookmarkedTopics.map(({ key, name }) => (
              <li key={key}>
                <a className="page-link" href={topicHash(key)}>
                  {name}
                </a>
              </li>
            ))}
          </ul>
        )}
      </section>

      <QuizHistory results={quizResults} />
      <ProgressData />
    </main>
  );
}
