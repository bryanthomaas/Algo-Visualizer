import type { GraphSnapshot, GraphNode, GraphEdge } from './types';

export const SAMPLE_GRAPH_NODES: GraphNode[] = [
  { id: 'A', label: 'A', x: 120, y: 100 },
  { id: 'B', label: 'B', x: 280, y: 70 },
  { id: 'C', label: 'C', x: 440, y: 100 },
  { id: 'D', label: 'D', x: 100, y: 260 },
  { id: 'E', label: 'E', x: 280, y: 240 },
  { id: 'F', label: 'F', x: 460, y: 260 },
  { id: 'G', label: 'G', x: 280, y: 380 }
];

export const SAMPLE_GRAPH_EDGES: GraphEdge[] = [
  { id: 'A-B', source: 'A', target: 'B', weight: 4 },
  { id: 'A-D', source: 'A', target: 'D', weight: 3 },
  { id: 'B-C', source: 'B', target: 'C', weight: 5 },
  { id: 'B-E', source: 'B', target: 'E', weight: 2 },
  { id: 'D-E', source: 'D', target: 'E', weight: 7 },
  { id: 'C-F', source: 'C', target: 'F', weight: 6 },
  { id: 'E-F', source: 'E', target: 'F', weight: 4 },
  { id: 'D-G', source: 'D', target: 'G', weight: 8 },
  { id: 'E-G', source: 'E', target: 'G', weight: 3 },
  { id: 'F-G', source: 'F', target: 'G', weight: 5 }
];

export function kruskalMST(nodes: GraphNode[], edges: GraphEdge[]): GraphSnapshot[] {
  const snapshots: GraphSnapshot[] = [];
  const sortedEdges = [...edges].sort((a, b) => a.weight - b.weight);

  // Disjoint set union-find
  const parent: Record<string, string> = {};
  nodes.forEach(n => { parent[n.id] = n.id; });

  const find = (i: string): string => {
    if (parent[i] === i) return i;
    parent[i] = find(parent[i]);
    return parent[i];
  };

  const union = (i: string, j: string) => {
    const rootI = find(i);
    const rootJ = find(j);
    if (rootI !== rootJ) {
      parent[rootI] = rootJ;
      return true;
    }
    return false;
  };

  const getDisjointSets = (): Record<string, string[]> => {
    const sets: Record<string, string[]> = {};
    for (const n of nodes) {
      const root = find(n.id);
      if (!sets[root]) sets[root] = [];
      sets[root].push(n.id);
    }
    return sets;
  };

  const mstEdges = new Set<string>();
  let totalWeight = 0;

  snapshots.push({
    nodes: nodes.map(n => ({ ...n })),
    edges: edges.map(e => ({ ...e })),
    description: 'Kruskal Algorithm Initialized: Edges sorted in non-decreasing order of weight.',
    currentLine: 1,
    mstWeight: 0,
    telemetry: {
      disjointSets: getDisjointSets(),
      pq: sortedEdges.map(e => ({ item: `${e.source}-${e.target}`, priority: e.weight }))
    }
  });

  for (const edge of sortedEdges) {
    const root1 = find(edge.source);
    const root2 = find(edge.target);

    // Show edge under evaluation
    snapshots.push({
      nodes: nodes.map(n => ({
        ...n,
        isActive: n.id === edge.source || n.id === edge.target
      })),
      edges: edges.map(e => ({
        ...e,
        isMST: mstEdges.has(e.id),
        isEvaluating: e.id === edge.id
      })),
      description: `Evaluating edge ${edge.source} - ${edge.target} with weight ${edge.weight}.`,
      currentLine: 5,
      mstWeight: totalWeight,
      telemetry: {
        disjointSets: getDisjointSets()
      }
    });

    if (root1 !== root2) {
      union(edge.source, edge.target);
      mstEdges.add(edge.id);
      totalWeight += edge.weight;

      snapshots.push({
        nodes: nodes.map(n => ({
          ...n,
          isVisited: true,
          isActive: n.id === edge.source || n.id === edge.target
        })),
        edges: edges.map(e => ({
          ...e,
          isMST: mstEdges.has(e.id),
          isEvaluating: false
        })),
        description: `Edge ${edge.source} - ${edge.target} added to MST (no cycle detected). Current MST weight: ${totalWeight}.`,
        currentLine: 8,
        mstWeight: totalWeight,
        telemetry: {
          disjointSets: getDisjointSets()
        }
      });

      if (mstEdges.size === nodes.length - 1) break;
    } else {
      snapshots.push({
        nodes: nodes.map(n => ({ ...n })),
        edges: edges.map(e => ({
          ...e,
          isMST: mstEdges.has(e.id),
          isEvaluating: false,
          isDiscarded: e.id === edge.id || e.isDiscarded
        })),
        description: `Edge ${edge.source} - ${edge.target} discarded: adding it would create a cycle.`,
        currentLine: 11,
        mstWeight: totalWeight,
        telemetry: {
          disjointSets: getDisjointSets()
        }
      });
    }
  }

  snapshots.push({
    nodes: nodes.map(n => ({ ...n, isVisited: true, isActive: false })),
    edges: edges.map(e => ({ ...e, isMST: mstEdges.has(e.id), isEvaluating: false })),
    description: `Minimum Spanning Tree Complete! Spanning all ${nodes.length} vertices with total optimal weight ${totalWeight}.`,
    currentLine: 14,
    mstWeight: totalWeight,
    telemetry: {
      disjointSets: getDisjointSets()
    }
  });

  return snapshots;
}
