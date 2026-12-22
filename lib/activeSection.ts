// Which title of a contents list is highlighted at a scroll position.

/** Every title stays highlighted for at least this many pixels of scrolling. */
const MIN_TURN = 80;

/**
 * The scroll position at which each heading's title lights up: when the heading is
 * halfway up the screen. Headings that can't get there, because the page starts or ends
 * first, are spread over the scrolling that is left, so short first and last sections
 * still get their turn.
 * `tops` are distances from the top of the page, in order; `max` is the furthest scroll.
 */
export function turningPoints(tops: number[], screen: number, max: number): number[] {
  if (max <= 0) return tops.map(() => Infinity); // everything fits on the screen
  const turn = Math.min(MIN_TURN, max / (tops.length + 1));
  const points = tops.map((top) => top - screen / 2);
  for (let i = 0; i < points.length; i++) points[i] = Math.max(points[i], i ? points[i - 1] + turn : 0);
  for (let i = points.length - 1, latest = max - turn; i >= 0; i--, latest -= turn) points[i] = Math.min(points[i], latest);
  return points;
}

/** The last title whose turn has come, or -1 above the first one. */
export const activeAt = (points: number[], y: number) => points.findLastIndex((p) => y >= p);
