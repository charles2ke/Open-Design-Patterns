import type { Structure, StructureBox, StructureLink } from '../types/pattern-guide';

export interface Rect {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface Line {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
}

export interface DiagramLayout {
  width: number;
  height: number;
  boxes: (StructureBox & Rect)[];
  links: (StructureLink & Line)[];
}

const BOX_WIDTH = 180;
const COLUMN_GAP = 70;
const ROW_GAP = 60;
const TITLE_HEIGHT = 32;
const MARGIN = 4;
/** Distance between two lines that join the same pair of boxes. */
const PARALLEL_GAP = 28;

export const MEMBER_HEIGHT = 18;

/** Moves from the centre of a box towards (dx, dy) until reaching its border. */
function borderPoint(box: Rect, dx: number, dy: number, shift: { x: number; y: number }) {
  const scale = Math.min(
    dx === 0 ? Infinity : box.width / 2 / Math.abs(dx),
    dy === 0 ? Infinity : box.height / 2 / Math.abs(dy),
  );
  return {
    x: box.x + box.width / 2 + dx * scale + shift.x,
    y: box.y + box.height / 2 + dy * scale + shift.y,
  };
}

function pairKey({ from, to }: StructureLink): string {
  return [from, to].sort().join('|');
}

/** Places boxes on their grid cells and joins them with straight lines between their borders. */
export function layoutDiagram({ boxes, links }: Structure): DiagramLayout {
  const boxHeight = (box: StructureBox) => {
    const members = box.members?.length ?? 0;
    return TITLE_HEIGHT + (members === 0 ? 0 : members * MEMBER_HEIGHT + 8);
  };
  const rowHeight = Math.max(...boxes.map(boxHeight)) + ROW_GAP;
  const placed = boxes.map((box) => ({
    ...box,
    x: MARGIN + box.at[0] * (BOX_WIDTH + COLUMN_GAP),
    y: MARGIN + box.at[1] * rowHeight,
    width: BOX_WIDTH,
    height: boxHeight(box),
  }));
  const byName = new Map(placed.map((box) => [box.name, box]));

  const lines = links.map((link, index) => {
    const from = byName.get(link.from);
    const to = byName.get(link.to);
    if (!from || !to) {
      throw new Error(`Structure link ${link.from} to ${link.to} names an unknown box.`);
    }
    const siblings = links.filter((other) => pairKey(other) === pairKey(link));
    const position = siblings.indexOf(links[index]) - (siblings.length - 1) / 2;
    const dx = to.x + to.width / 2 - (from.x + from.width / 2);
    const dy = to.y + to.height / 2 - (from.y + from.height / 2);
    // Parallel lines move along the border they leave from, so both still touch the boxes.
    const isVertical = Math.abs(dy) * BOX_WIDTH > Math.abs(dx) * Math.min(from.height, to.height);
    const shift = isVertical
      ? { x: position * PARALLEL_GAP, y: 0 }
      : { x: 0, y: position * PARALLEL_GAP };
    const start = borderPoint(from, dx, dy, shift);
    const end = borderPoint(to, -dx, -dy, shift);
    return { ...link, x1: start.x, y1: start.y, x2: end.x, y2: end.y };
  });

  return {
    width: Math.max(...placed.map((box) => box.x + box.width)) + MARGIN,
    height: Math.max(...placed.map((box) => box.y + box.height)) + MARGIN,
    boxes: placed,
    links: lines,
  };
}
