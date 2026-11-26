// Line interpolation for uninterrupted drawing at fast mouse swipe speeds

export interface Point {
  row: number;
  col: number;
}

export function getBresenhamLine(p0: Point, p1: Point): Point[] {
  const points: Point[] = [];
  let r0 = p0.row;
  let c0 = p0.col;
  const r1 = p1.row;
  const c1 = p1.col;

  const dr = Math.abs(r1 - r0);
  const dc = Math.abs(c1 - c0);
  const sr = r0 < r1 ? 1 : -1;
  const sc = c0 < c1 ? 1 : -1;
  let err = (dr > dc ? dr : -dc) / 2;

  while (true) {
    points.push({ row: r0, col: c0 });
    if (r0 === r1 && c0 === c1) break;
    const e2 = err;
    if (e2 > -dr) {
      err -= dc;
      r0 += sr;
    }
    if (e2 < dc) {
      err += dr;
      c0 += sc;
    }
  }

  return points;
}
