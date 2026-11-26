import type { GridNode } from '../../types';

const DIRS = [
  [0, 1],
  [1, 0],
  [0, -1],
  [-1, 0],
] as const;

/**
 * Guarantees a valid 4-directional walkable path from startNode to endNode
 * using 0-1 BFS (0 cost for existing open cells, 1 cost to carve a wall).
 * Runs before terrain injection so only minimal wall bridges are opened.
 */
export function bridgeMazeConnectivity(
  grid: GridNode[][],
  startNode: { row: number; col: number },
  endNode: { row: number; col: number }
): void {
  const rows = grid.length;
  const cols = rows > 0 ? grid[0].length : 0;
  if (rows === 0 || cols === 0) return;

  const { row: sr, col: sc } = startNode;
  const { row: er, col: ec } = endNode;
  if (sr < 0 || sr >= rows || sc < 0 || sc >= cols) return;
  if (er < 0 || er >= rows || ec < 0 || ec >= cols) return;

  const total = rows * cols;
  const dist = new Int32Array(total).fill(total + 1);
  const parent = new Int32Array(total).fill(-1);

  const startIdx = sr * cols + sc;
  const endIdx = er * cols + ec;
  dist[startIdx] = 0;

  const front: number[] = [];
  const back: number[] = [startIdx];
  let backHead = 0;

  while (front.length > 0 || backHead < back.length) {
    const idx = front.length > 0 ? front.pop()! : back[backHead++];
    if (idx === endIdx) break;

    const r = Math.floor(idx / cols);
    const c = idx % cols;
    const d = dist[idx];

    for (const [dr, dc] of DIRS) {
      const nr = r + dr;
      const nc = c + dc;
      if (nr < 0 || nr >= rows || nc < 0 || nc >= cols) continue;

      const nIdx = nr * cols + nc;
      const weight = grid[nr][nc].type === 'wall' ? 1 : 0;
      const nd = d + weight;

      if (nd < dist[nIdx]) {
        dist[nIdx] = nd;
        parent[nIdx] = idx;
        if (weight === 0) {
          front.push(nIdx);
        } else {
          back.push(nIdx);
        }
      }
    }
  }

  if (dist[endIdx] > 0 && parent[endIdx] !== -1) {
    let cur = endIdx;
    while (cur !== -1) {
      const r = Math.floor(cur / cols);
      const c = cur % cols;
      if (grid[r][c].type === 'wall') {
        grid[r][c].type = 'unvisited';
      }
      if (cur === startIdx) break;
      cur = parent[cur];
    }
  }
}
