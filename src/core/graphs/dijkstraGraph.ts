import type { GraphSnapshot, GraphNode, GraphEdge } from './types';

export function dijkstraGraph(
  nodes: GraphNode[],
  edges: GraphEdge[],
  startNodeId: string,
  targetNodeId?: string
): GraphSnapshot[] {
  const snapshots: GraphSnapshot[] = [];
  if (nodes.length === 0) return snapshots;

  const startId = nodes.some(n => n.id === startNodeId) ? startNodeId : nodes[0].id;
  const targetId = (targetNodeId && nodes.some(n => n.id === targetNodeId))
    ? targetNodeId
    : (nodes.length > 1 ? nodes[nodes.length - 1].id : startId);

  // Build undirected adjacency list
  const adj = new Map<string, { neighbor: string; edge: GraphEdge }[]>();
  for (const n of nodes) {
    adj.set(n.id, []);
  }
  for (const e of edges) {
    adj.get(e.source)?.push({ neighbor: e.target, edge: e });
    adj.get(e.target)?.push({ neighbor: e.source, edge: e });
  }

  const distances: Record<string, number> = {};
  const prev: Record<string, { prevNode: string; edgeId: string } | null> = {};
  for (const n of nodes) {
    distances[n.id] = Infinity;
    prev[n.id] = null;
  }
  distances[startId] = 0;

  const visited = new Set<string>();
  const visitedOrder: string[] = [];

  interface PQItem {
    nodeId: string;
    distance: number;
  }
  const pq: PQItem[] = [{ nodeId: startId, distance: 0 }];

  const getTelemetry = () => ({
    pq: pq.map(item => ({
      item: `Node ${item.nodeId}`,
      priority: item.distance
    })),
    distances: { ...distances },
    visitedOrder: [...visitedOrder]
  });

  // Step 1: Initial Snapshot
  snapshots.push({
    nodes: nodes.map(n => ({
      ...n,
      distance: distances[n.id],
      isStart: n.id === startId,
      isTarget: n.id === targetId,
      isVisited: false,
      isActive: n.id === startId
    })),
    edges: edges.map(e => ({ ...e })),
    description: `Dijkstra Initialized: Source node ${startId} set to distance 0, all other nodes set to ∞.`,
    currentLine: 1,
    telemetry: getTelemetry()
  });

  let targetReached = false;

  while (pq.length > 0) {
    pq.sort((a, b) => a.distance - b.distance);
    const { nodeId: u, distance: d } = pq.shift()!;

    if (visited.has(u)) continue;
    if (d === Infinity) break;

    visited.add(u);
    visitedOrder.push(u);

    // Snapshot: Node extracted
    snapshots.push({
      nodes: nodes.map(n => ({
        ...n,
        distance: distances[n.id],
        isStart: n.id === startId,
        isTarget: n.id === targetId,
        isVisited: visited.has(n.id),
        isActive: n.id === u
      })),
      edges: edges.map(e => ({ ...e })),
      description: `Selected node ${u} with minimum distance ${d} from Priority Queue. Marked as settled.`,
      currentLine: 4,
      telemetry: getTelemetry()
    });

    if (u === targetId) {
      targetReached = true;
      break;
    }

    const neighbors = adj.get(u) || [];
    for (const { neighbor: v, edge } of neighbors) {
      if (visited.has(v)) continue;

      // Evaluation snapshot
      snapshots.push({
        nodes: nodes.map(n => ({
          ...n,
          distance: distances[n.id],
          isStart: n.id === startId,
          isTarget: n.id === targetId,
          isVisited: visited.has(n.id),
          isActive: n.id === u || n.id === v
        })),
        edges: edges.map(e => ({
          ...e,
          isEvaluating: e.id === edge.id
        })),
        description: `Examining neighbor ${v} via edge ${u} - ${v} (weight ${edge.weight}).`,
        currentLine: 6,
        telemetry: getTelemetry()
      });

      const alt = d + edge.weight;
      if (alt < distances[v]) {
        const oldDist = distances[v];
        distances[v] = alt;
        prev[v] = { prevNode: u, edgeId: edge.id };
        pq.push({ nodeId: v, distance: alt });

        // Relaxation snapshot
        snapshots.push({
          nodes: nodes.map(n => ({
            ...n,
            distance: distances[n.id],
            isStart: n.id === startId,
            isTarget: n.id === targetId,
            isVisited: visited.has(n.id),
            isActive: n.id === v
          })),
          edges: edges.map(e => ({
            ...e,
            isEvaluating: false
          })),
          description: `Relaxed distance to node ${v}: updated from ${oldDist === Infinity ? '∞' : oldDist} to ${alt} via node ${u}.`,
          currentLine: 8,
          telemetry: getTelemetry()
        });
      }
    }
  }

  // Backtrack shortest path from targetId
  const shortestPathEdgeIds = new Set<string>();
  const shortestPathNodeIds = new Set<string>();
  let curr = targetId;
  const pathNodes: string[] = [];

  if (distances[targetId] !== Infinity && (targetReached || prev[targetId] !== null)) {
    while (curr) {
      pathNodes.unshift(curr);
      shortestPathNodeIds.add(curr);
      const prevEntry = prev[curr];
      if (!prevEntry) break;
      shortestPathEdgeIds.add(prevEntry.edgeId);
      curr = prevEntry.prevNode;
    }
  }

  const finalCost = distances[targetId];

  if (shortestPathNodeIds.size > 1 || (startId === targetId && targetReached)) {
    snapshots.push({
      nodes: nodes.map(n => ({
        ...n,
        distance: distances[n.id],
        isStart: n.id === startId,
        isTarget: n.id === targetId,
        isVisited: visited.has(n.id),
        isPath: shortestPathNodeIds.has(n.id),
        isActive: false
      })),
      edges: edges.map(e => ({
        ...e,
        isShortestPath: shortestPathEdgeIds.has(e.id),
        isEvaluating: false
      })),
      description: `Shortest Path Reconstructed: [${pathNodes.join(' → ')}] with total cost ${finalCost}.`,
      currentLine: 11,
      pathCost: finalCost,
      telemetry: {
        ...getTelemetry(),
        shortestPathEdges: Array.from(shortestPathEdgeIds)
      }
    });
  } else {
    snapshots.push({
      nodes: nodes.map(n => ({
        ...n,
        distance: distances[n.id],
        isStart: n.id === startId,
        isTarget: n.id === targetId,
        isVisited: visited.has(n.id),
        isActive: false
      })),
      edges: edges.map(e => ({ ...e, isEvaluating: false })),
      description: `Search Complete: Target node ${targetId} is unreachable from start node ${startId}.`,
      currentLine: 11,
      pathCost: Infinity,
      telemetry: getTelemetry()
    });
  }

  return snapshots;
}
