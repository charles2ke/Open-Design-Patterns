import { useState } from 'react';
import { neighbours, patternLinks } from '../data/pattern-map';
import { patterns } from '../data/patterns';
import { patternDetailHash } from '../routes';
import { MAP_HEIGHT, MAP_WIDTH, layoutMap, type MapNode } from '../utils/mapLayout';

const nodes = layoutMap(patterns.map(({ slug }) => slug));
const nodeBySlug = new Map(nodes.map((node) => [node.slug, node]));
const patternBySlug = new Map(patterns.map((pattern) => [pattern.slug, pattern]));

const LABEL_OFFSET = { start: 12, middle: 0, end: -12 };

function modifier(isActive: boolean, isAnyActive: boolean): string {
  if (!isAnyActive) return '';
  return isActive ? ' pattern-map__item--active' : ' pattern-map__item--dimmed';
}

/** Related patterns as a graph. Pointing at or tabbing to a pattern highlights its relations. */
export function PatternMap() {
  const [active, setActive] = useState<string | null>(null);
  const highlighted = active === null ? [] : [active, ...neighbours(active)];

  const renderNode = ({ slug, x, y, anchor }: MapNode) => {
    const { name, category } = patternBySlug.get(slug)!;
    return (
      <a
        key={slug}
        href={patternDetailHash(slug)}
        className={`pattern-map__node pattern-map__node--${category.toLowerCase()}${modifier(highlighted.includes(slug), active !== null)}`}
        onFocus={() => setActive(slug)}
        onBlur={() => setActive(null)}
        onMouseEnter={() => setActive(slug)}
        onMouseLeave={() => setActive(null)}
      >
        <circle cx={x} cy={y} r="7" />
        <text
          x={x + LABEL_OFFSET[anchor]}
          y={anchor === 'middle' ? y - 14 : y + 5}
          textAnchor={anchor}
        >
          {name}
        </text>
      </a>
    );
  };

  return (
    <>
      <ul className="pattern-map__legend">
        <li className="pattern-map__key pattern-map__key--creational">Creational</li>
        <li className="pattern-map__key pattern-map__key--structural">Structural</li>
        <li className="pattern-map__key pattern-map__key--behavioral">Behavioral</li>
      </ul>
      <div className="diagram">
        <svg
          role="group"
          aria-label="Map of related patterns"
          className="pattern-map"
          viewBox={`0 0 ${MAP_WIDTH} ${MAP_HEIGHT}`}
        >
          {patternLinks.map(([from, to]) => {
            const start = nodeBySlug.get(from)!;
            const end = nodeBySlug.get(to)!;
            return (
              <line
                key={`${from}/${to}`}
                className={`pattern-map__link${modifier(from === active || to === active, active !== null)}`}
                x1={start.x}
                y1={start.y}
                x2={end.x}
                y2={end.y}
              />
            );
          })}
          {nodes.map(renderNode)}
        </svg>
      </div>
      <details className="pattern-map__list">
        <summary>The same map as a list</summary>
        <ul>
          {patterns.map(({ slug, name }) => (
            <li key={slug}>
              <strong>{name}:</strong>{' '}
              {neighbours(slug)
                .map((other) => patternBySlug.get(other)!.name)
                .join(', ')}
            </li>
          ))}
        </ul>
      </details>
    </>
  );
}
