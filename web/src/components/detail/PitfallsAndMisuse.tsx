import { useRef } from 'react';
import { findTopic, topicHash } from '../../data/topics';
import type { Misuse } from '../../types/pattern-guide';
import { Text } from '../Text';
import { DetailSection } from './sections';

interface PitfallsAndMisuseProps {
  pitfalls: string[];
  misuse: Misuse[];
}

/** Pitfalls are mistakes in a fitting use; misuse is reaching for the pattern when it does not fit. */
export function PitfallsAndMisuse({ pitfalls, misuse }: PitfallsAndMisuseProps) {
  const misuseHeading = useRef<HTMLHeadingElement>(null);

  return (
    <>
      <DetailSection id="pitfalls" title="detail.pitfalls">
        <ul>
          {pitfalls.map((pitfall) => (
            <li key={pitfall}>{pitfall}</li>
          ))}
        </ul>
        {/* A button, because the address hash selects the page and cannot hold an in-page anchor. */}
        <button type="button" className="button" onClick={() => misuseHeading.current?.focus()}>
          <Text id="detail.misuse" />
        </button>
      </DetailSection>
      <DetailSection id="misuse" title="detail.misuse" headingRef={misuseHeading}>
        <dl className="pattern-detail__participants">
          {misuse.map(({ name, symptom, instead, better }) => {
            const alternative = better === undefined ? undefined : findTopic(better);
            return (
              <div key={name}>
                <dt>{name}</dt>
                <dd>
                  <strong>Sign:</strong> {symptom}
                </dd>
                <dd>
                  <strong>Instead:</strong> {instead}{' '}
                  {alternative ? (
                    <a className="page-link" href={topicHash(alternative.key)}>
                      Compare with {alternative.name}
                    </a>
                  ) : null}
                </dd>
              </div>
            );
          })}
        </dl>
      </DetailSection>
    </>
  );
}
