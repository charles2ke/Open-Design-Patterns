import { Text } from '../components/Text';
import { architecturePatterns } from '../data/architecture';
import { decisionResults } from '../data/decision-tree';
import { findPatternDetail } from '../data/pattern-details';
import { patterns } from '../data/patterns';
import { PATTERN_CATEGORIES } from '../types/pattern';

interface Row {
  name: string;
  intent: string;
  useWhen: string;
  whenNotToUse?: string;
}

function SummaryTable({ title, rows }: { title: string; rows: Row[] }) {
  return (
    <div className="table-scroll" role="region" aria-label={title} tabIndex={0}>
      <table className="cheat-sheet__table">
        <caption>{title}</caption>
        <thead>
          <tr>
            <th scope="col">Pattern</th>
            <th scope="col">What it does</th>
            <th scope="col">Use when</th>
            <th scope="col">Avoid when</th>
          </tr>
        </thead>
        <tbody>
          {rows.map(({ name, intent, useWhen, whenNotToUse }) => (
            <tr key={name}>
              <th scope="row">{name}</th>
              <td>{intent}</td>
              <td>{useWhen}</td>
              <td>{whenNotToUse}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function CheatSheetPage() {
  return (
    <main className="index-page cheat-sheet">
      <header className="header">
        <h1>
          <Text id="nav.cheatSheet" />
        </h1>
        <p className="header__subtitle">Every pattern on a few pages, made for printing.</p>
      </header>
      <p className="cheat-sheet__print">
        <button type="button" className="button button--primary" onClick={() => window.print()}>
          Print or save as PDF
        </button>
      </p>

      <h2>Quick selection</h2>
      <dl className="cheat-sheet__guide">
        {decisionResults().map(({ need, slug }) => (
          <div key={slug}>
            <dt>{need}</dt>
            <dd>{patterns.find((pattern) => pattern.slug === slug)?.name}</dd>
          </div>
        ))}
      </dl>

      {PATTERN_CATEGORIES.map((category) => (
        <SummaryTable
          key={category}
          title={`${category} patterns`}
          rows={patterns
            .filter((pattern) => pattern.category === category)
            .map((pattern) => ({ ...pattern, ...findPatternDetail(pattern.slug) }))}
        />
      ))}
      <SummaryTable title="Architecture patterns" rows={architecturePatterns} />
    </main>
  );
}
