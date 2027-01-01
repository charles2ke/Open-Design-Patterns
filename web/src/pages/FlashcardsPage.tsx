import { useRef, useState } from 'react';
import { FilterButtonGroup } from '../components/FilterButtonGroup';
import { Text } from '../components/Text';
import { DECKS, DECK_NAMES, type DeckName, type Flashcard } from '../data/flashcards';
import { saveFlashcardReview, useProgress } from '../progress/progress';
import { dueCards, nextReview } from '../utils/spacedRepetition';

export function FlashcardsPage() {
  const { flashcards: reviews } = useProgress();
  const [deck, setDeck] = useState<DeckName>(DECK_NAMES[0]);
  const [isRevealed, setIsRevealed] = useState(false);
  // Fixed between answers, so that a card cannot change while someone is thinking.
  const [now, setNow] = useState(Date.now);
  const headingRef = useRef<HTMLHeadingElement>(null);

  const cards: Flashcard[] = DECKS[deck];
  const due = dueCards(cards, reviews, now);
  const card = due.at(0);

  const show = (nextDeck: DeckName) => {
    setDeck(nextDeck);
    setIsRevealed(false);
    setNow(Date.now());
  };

  const answer = (id: string, isKnown: boolean) => {
    const answeredAt = Date.now();
    saveFlashcardReview(id, nextReview(reviews[id], isKnown, answeredAt));
    setIsRevealed(false);
    setNow(answeredAt);
    headingRef.current?.focus();
  };

  return (
    <main className="pattern-detail">
      <header className="header">
        <h1>
          <Text id="nav.flashcards" />
        </h1>
        <p className="header__subtitle">
          Cards you know come back later and later, up to three weeks. Cards you forgot come back
          after ten minutes.
        </p>
      </header>
      <FilterButtonGroup label="Deck" options={DECK_NAMES} value={deck} onChange={show} />

      <section className="pattern-detail__section flashcard" aria-labelledby="flashcard-title">
        <h2 id="flashcard-title" ref={headingRef} tabIndex={-1}>
          {due.length} of {cards.length} cards to review
        </h2>
        {card ? (
          <>
            <p className="flashcard__question">{card.question}</p>
            {card.options ? (
              <ul>
                {card.options.map((option) => (
                  <li key={option}>{option}</li>
                ))}
              </ul>
            ) : null}
            <div role="status">
              {isRevealed ? (
                <>
                  <p className="flashcard__answer">{card.answer}</p>
                  <p>{card.explanation}</p>
                </>
              ) : null}
            </div>
            {isRevealed && card.href ? (
              <p>
                <a className="page-link" href={card.href}>
                  Read about {card.answer}
                </a>
              </p>
            ) : null}
            <div className="playground__actions">
              {isRevealed ? (
                <>
                  <button type="button" className="button" onClick={() => answer(card.id, false)}>
                    I forgot
                  </button>
                  <button
                    type="button"
                    className="button button--primary"
                    onClick={() => answer(card.id, true)}
                  >
                    I knew it
                  </button>
                </>
              ) : (
                <button
                  type="button"
                  className="button button--primary"
                  onClick={() => setIsRevealed(true)}
                >
                  Show answer
                </button>
              )}
            </div>
          </>
        ) : (
          <NothingDue
            nextDueAt={Math.min(...cards.map(({ id }) => Date.parse(reviews[id].dueAt)))}
            onCheckAgain={() => setNow(Date.now())}
          />
        )}
      </section>
    </main>
  );
}

interface NothingDueProps {
  nextDueAt: number;
  onCheckAgain: () => void;
}

function NothingDue({ nextDueAt, onCheckAgain }: NothingDueProps) {
  return (
    <>
      <p>
        Nothing to review in this deck. The next card is due on{' '}
        {new Date(nextDueAt).toLocaleString('en', { dateStyle: 'medium', timeStyle: 'short' })}.
      </p>
      <button type="button" className="button" onClick={onCheckAgain}>
        Check again
      </button>
    </>
  );
}
