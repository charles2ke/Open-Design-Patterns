export interface MapNode {
  slug: string;
  x: number;
  y: number;
  /** Labels point away from the circle so that they stay clear of the links. */
  anchor: 'start' | 'middle' | 'end';
}

export const MAP_WIDTH = 960;
export const MAP_HEIGHT = 680;
const RADIUS = 295;

/** Spreads the nodes evenly around a circle, clockwise from the top. */
export function layoutMap(slugs: string[]): MapNode[] {
  return slugs.map((slug, index) => {
    const angle = (index / slugs.length) * 2 * Math.PI;
    const side = Math.sin(angle);
    return {
      slug,
      x: MAP_WIDTH / 2 + RADIUS * side,
      y: MAP_HEIGHT / 2 - RADIUS * Math.cos(angle),
      anchor: Math.abs(side) < 0.01 ? 'middle' : side > 0 ? 'start' : 'end',
    };
  });
}
