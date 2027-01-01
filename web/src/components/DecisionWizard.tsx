import { useRef, useState } from 'react';
import { decisionTree, type DecisionOption, type DecisionQuestion } from '../data/decision-tree';
import { patterns } from '../data/patterns';
import { patternDetailHash } from '../routes';

/** Asks a few questions and suggests a pattern. */
export function DecisionWizard() {
  const [answers, setAnswers] = useState<DecisionOption[]>([]);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const current: DecisionQuestion | string = answers.at(-1)?.next ?? decisionTree;
  const pattern = patterns.find(({ slug }) => slug === current);

  const update = (next: DecisionOption[]) => {
    setAnswers(next);
    // The pressed button disappears, so focus moves to what replaced it.
    headingRef.current?.focus();
  };

  return (
    <div className="wizard">
      {answers.length === 0 ? null : (
        <p className="wizard__path">{answers.map(({ label }) => label).join(' → ')}</p>
      )}
      <h3 ref={headingRef} tabIndex={-1} className="wizard__question">
        {typeof current === 'string' ? `Try ${pattern!.name}` : current.question}
      </h3>
      {typeof current === 'string' ? (
        <p>
          {pattern!.intent}{' '}
          <a className="page-link" href={patternDetailHash(current)}>
            Read about {pattern!.name}
          </a>
        </p>
      ) : (
        <div className="wizard__options">
          {current.options.map((option) => (
            <button
              key={option.label}
              type="button"
              className="button"
              onClick={() => update([...answers, option])}
            >
              {option.label}
            </button>
          ))}
        </div>
      )}
      {answers.length === 0 ? null : (
        <div className="playground__actions">
          <button type="button" className="button" onClick={() => update(answers.slice(0, -1))}>
            Back
          </button>
          <button type="button" className="button" onClick={() => update([])}>
            Start again
          </button>
        </div>
      )}
    </div>
  );
}
