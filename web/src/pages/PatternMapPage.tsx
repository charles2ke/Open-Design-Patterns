import { DecisionWizard } from '../components/DecisionWizard';
import { PatternMap } from '../components/PatternMap';
import { Text } from '../components/Text';
import { confusablePairs } from '../data/pattern-map';
import { patterns } from '../data/patterns';
import { patternDetailHash } from '../routes';

function PatternName({ slug }: { slug: string }) {
  return patterns.find((pattern) => pattern.slug === slug)?.name;
}

function PatternLink({ slug }: { slug: string }) {
  return (
    <a className="page-link" href={patternDetailHash(slug)}>
      <PatternName slug={slug} />
    </a>
  );
}

export function PatternMapPage() {
  return (
    <main className="pattern-detail">
      <header className="header">
        <h1>
          <Text id="nav.map" />
        </h1>
        <p className="header__subtitle">
          Find the pattern you need, see what it relates to, and tell similar ones apart.
        </p>
      </header>

      <section className="pattern-detail__section" aria-labelledby="map-wizard-title">
        <h2 id="map-wizard-title">Which pattern fits?</h2>
        <DecisionWizard />
      </section>

      <section className="pattern-detail__section" aria-labelledby="map-graph-title">
        <h2 id="map-graph-title">How patterns relate</h2>
        <p>Point at a pattern or tab to it to highlight its relations. Select it to open it.</p>
        <PatternMap />
      </section>

      <section className="pattern-detail__section" aria-labelledby="map-pairs-title">
        <h2 id="map-pairs-title">Easily confused</h2>
        <ul className="pairs">
          {confusablePairs.map(({ patterns: [first, second], shared, tells }) => (
            <li key={`${first}/${second}`} className="pairs__item">
              <h3>
                <PatternLink slug={first} /> or <PatternLink slug={second} />?
              </h3>
              <p>{shared}</p>
              <dl>
                <dt>
                  <PatternName slug={first} />
                </dt>
                <dd>{tells[0]}</dd>
                <dt>
                  <PatternName slug={second} />
                </dt>
                <dd>{tells[1]}</dd>
              </dl>
            </li>
          ))}
        </ul>
      </section>
    </main>
  );
}
