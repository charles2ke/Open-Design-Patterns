import { useEffect, useState } from 'react';
import { Header } from '../components/Header';
import { ProgressData } from '../components/ProgressData';
import { QuizHistory } from '../components/QuizHistory';
import { Text } from '../components/Text';
import { SECTIONS, SECTION_IDS, findTopics, topicHash, topicsInSection } from '../data/topics';
import { useProgress } from '../progress/progress';
import { isStorageAvailable } from '../utils/storage';

export function ProgressPage() {
  const { bookmarks, completed, quizResults } = useProgress();
  const [storageAvailable, setStorageAvailable] = useState(true);
  const bookmarkedTopics = findTopics(bookmarks);

  useEffect(() => {
    setStorageAvailable(isStorageAvailable());
  }, []);

  return (
    <main className="pattern-detail">
      <Header
        title="My Progress"
        subtitle="Saved in this browser only. Nothing is sent to a server."
      />
      {!storageAvailable ? (
        <p className="notice" role="alert">
          This browser is blocking storage, so progress is lost when you close the page.
        </p>
      ) : null}

      <section className="pattern-detail__section" aria-labelledby="progress-learned-title">
        <h2 id="progress-learned-title">Learned</h2>
        <ul className="progress-list">
          {SECTION_IDS.map((id) => {
            const sectionTopics = topicsInSection(id);
            const learned = sectionTopics.filter(({ key }) => completed.includes(key)).length;
            return (
              <li key={id}>
                <label className="progress-list__item">
                  <span>
                    <Text id={SECTIONS[id]} />: {learned} of {sectionTopics.length}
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
          <p>No bookmarks yet. Use the Bookmark button on any topic page.</p>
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
