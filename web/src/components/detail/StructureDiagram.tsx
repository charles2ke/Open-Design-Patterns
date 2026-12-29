import type { Structure, StructureLinkKind } from '../../types/pattern-guide';
import { MEMBER_HEIGHT, layoutDiagram } from '../../utils/diagramLayout';

const LINK_VERBS: Record<StructureLinkKind, string> = {
  uses: 'uses',
  holds: 'keeps a reference to',
  creates: 'creates',
  implements: 'implements or extends',
};

interface StructureDiagramProps {
  title: string;
  structure: Structure;
}

/** The same relations are listed as text below, for screen readers and small screens. */
export function StructureDiagram({ title, structure }: StructureDiagramProps) {
  const { width, height, boxes, links } = layoutDiagram(structure);

  return (
    <>
      <div className="diagram" role="region" aria-label="Structure diagram, scrollable" tabIndex={0}>
        <svg
          role="img"
          aria-label={`Structure diagram of ${title}. The relations are listed below.`}
          viewBox={`0 0 ${width} ${height}`}
          width={width}
          height={height}
        >
          <defs>
            <marker
              id="diagram-arrow"
              viewBox="0 0 10 10"
              refX="9"
              refY="5"
              markerWidth="9"
              markerHeight="9"
              orient="auto"
            >
              <path className="diagram__arrow" d="M1 1 L9 5 L1 9" />
            </marker>
            <marker
              id="diagram-triangle"
              viewBox="0 0 12 12"
              refX="11"
              refY="6"
              markerWidth="12"
              markerHeight="12"
              orient="auto"
            >
              <path className="diagram__triangle" d="M1 1 L11 6 L1 11 Z" />
            </marker>
          </defs>
          {links.map(({ from, to, kind, x1, y1, x2, y2 }) => (
            <line
              key={`${from}-${kind}-${to}`}
              className={`diagram__link diagram__link--${kind}`}
              x1={x1}
              y1={y1}
              x2={x2}
              y2={y2}
              markerEnd={`url(#diagram-${kind === 'implements' ? 'triangle' : 'arrow'})`}
            />
          ))}
          {boxes.map((box) => (
            <g key={box.name} transform={`translate(${box.x} ${box.y})`}>
              <rect
                className={box.isAbstract ? 'diagram__box diagram__box--abstract' : 'diagram__box'}
                width={box.width}
                height={box.height}
                rx="6"
              />
              <text className="diagram__name" x={box.width / 2} y="21" textAnchor="middle">
                {box.name}
              </text>
              {(box.members ?? []).map((member, index) => (
                <text key={member} className="diagram__member" x="10" y={46 + index * MEMBER_HEIGHT}>
                  {member}
                </text>
              ))}
            </g>
          ))}
        </svg>
      </div>
      <p className="diagram__note">
        Dashed boxes are interfaces or abstract types. Dashed lines mean “implements or extends”.
      </p>
      <ul>
        {structure.links.map(({ from, to, kind }) => (
          <li key={`${from}-${kind}-${to}`}>
            {from} {LINK_VERBS[kind]} {to}.
          </li>
        ))}
      </ul>
    </>
  );
}
