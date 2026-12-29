/** Number of edits (insert, delete, replace) that turn `a` into `b`. */
function editDistance(a: string, b: string): number {
  let previous = Array.from({ length: b.length + 1 }, (_, index) => index);
  for (let row = 1; row <= a.length; row += 1) {
    const current = [row];
    for (let column = 1; column <= b.length; column += 1) {
      const replaced = previous[column - 1] + (a[row - 1] === b[column - 1] ? 0 : 1);
      current.push(Math.min(previous[column] + 1, current[column - 1] + 1, replaced));
    }
    previous = current;
  }
  return previous[b.length];
}

/** Shorter words are too similar to each other for typo matching to help. */
const MIN_FUZZY_LENGTH = 4;

function isTypoOf(query: string, name: string): boolean {
  if (query.length < MIN_FUZZY_LENGTH) {
    return false;
  }
  const allowed = query.length <= 5 ? 1 : 2;
  return [name, ...name.split(' ')].some((part) => editDistance(query, part) <= allowed);
}

/** Case-insensitive match against any of the fields. An empty query matches everything. */
export function includesQuery(fields: string[], query: string): boolean {
  const needle = query.trim().toLowerCase();
  return fields.some((field) => field.toLowerCase().includes(needle));
}

/** Items that match. Names with a small typo are used only when nothing matches exactly. */
export function search<T extends { name: string }>(
  items: T[],
  query: string,
  matches: (item: T, query: string) => boolean,
  names: (item: T) => string[] = ({ name }) => [name],
): T[] {
  const exact = items.filter((item) => matches(item, query));
  const needle = query.trim().toLowerCase();
  return exact.length > 0
    ? exact
    : items.filter((item) => names(item).some((name) => isTypoOf(needle, name.toLowerCase())));
}
