import type { GraphEdge } from './types';

export function upsertUndirectedEdge(
  edges: GraphEdge[],
  source: string,
  target: string,
  weight: number
): GraphEdge[] {
  const existingIdx = edges.findIndex(
    (e) =>
      (e.source === source && e.target === target) ||
      (e.source === target && e.target === source)
  );
  if (existingIdx >= 0) {
    return edges.map((e, i) => (i === existingIdx ? { ...e, weight } : e));
  }
  return [
    ...edges,
    { id: `${source}-${target}`, source, target, weight },
  ];
}
