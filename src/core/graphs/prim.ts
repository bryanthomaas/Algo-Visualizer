import type { GraphSnapshot, GraphNode, GraphEdge } from './types';

export function primMST(
  nodes: GraphNode[],
  edges: GraphEdge[],
  startNodeId?: string
): GraphSnapshot[] {
  const snapshots: GraphSnapshot[] = [];
  if (nodes.length === 0) return snapshots;

  // Build adjacency list for undirected graph
  const adj = new Map<string, { neighbor: string; edge: GraphEdge }[]>();
  for (const n of nodes) {
    adj.set(n.id, []);
  }
  for (const e of edges) {
    adj.get(e.source)?.push({ neighbor: e.target, edge: e });
    adj.get(e.target)?.push({ neighbor: e.source, edge: e });
  }

  const startId = (startNodeId && nodes.some(n => n.id === startNodeId)) ? startNodeId : nodes[0].id;
  const inMST = new Set<string>([startId]);
  const mstEdgeIds = new Set<string>();
  const visitedOrder: string[] = [startId];
  let totalWeight = 0;

  // Priority Queue entries: { edge: GraphEdge, from: string, to: string }
  interface PQEntry {
    edge: GraphEdge;
    from: string;
    to: string;
  }
  let fringePQ: PQEntry[] = [];

  const addIncidentEdges = (nodeId: string) => {
    const incident = adj.get(nodeId) || [];
    for (const { neighbor, edge } of incident) {
      if (!inMST.has(neighbor)) {
        fringePQ.push({ edge, from: nodeId, to: neighbor });
      }
    }
    fringePQ.sort((a, b) => a.edge.weight - b.edge.weight);
  };

  addIncidentEdges(startId);

  const getTelemetry = () => ({
    pq: fringePQ.map(item => ({
      item: `${item.from}-${item.to}`,
      priority: item.edge.weight
    })),
    activeCut: Array.from(inMST),
    visitedOrder: [...visitedOrder]
  });

  // Step 1: Initial Snapshot
  snapshots.push({
    nodes: nodes.map(n => ({
      ...n,
      isVisited: n.id === startId,
      isActive: n.id === startId
    })),
    edges: edges.map(e => ({ ...e })),
    description: `Prim's MST Initialized: Started at root node ${startId}. Incident edges pushed to Min-Priority Queue.`,
    currentLine: 1,
    mstWeight: 0,
    telemetry: getTelemetry()
  });

  while (fringePQ.length > 0 && inMST.size < nodes.length) {
    const current = fringePQ.shift()!;
    const { edge, from, to } = current;

    // Snapshot: Evaluating edge
    snapshots.push({
      nodes: nodes.map(n => ({
        ...n,
        isVisited: inMST.has(n.id),
        isActive: n.id === from || n.id === to
      })),
      edges: edges.map(e => ({
        ...e,
        isMST: mstEdgeIds.has(e.id),
        isEvaluating: e.id === edge.id
      })),
      description: `Evaluating candidate edge ${from} - ${to} with weight ${edge.weight} from Priority Queue.`,
      currentLine: 4,
      mstWeight: totalWeight,
      telemetry: getTelemetry()
    });

    if (inMST.has(to)) {
      // Discard because destination node is already in tree (cycle)
      snapshots.push({
        nodes: nodes.map(n => ({
          ...n,
          isVisited: inMST.has(n.id),
          isActive: false
        })),
        edges: edges.map(e => ({
          ...e,
          isMST: mstEdgeIds.has(e.id),
          isEvaluating: false,
          isDiscarded: e.id === edge.id || e.isDiscarded
        })),
        description: `Edge ${from} - ${to} discarded: node ${to} is already in the tree (would form a cycle).`,
        currentLine: 5,
        mstWeight: totalWeight,
        telemetry: getTelemetry()
      });
    } else {
      // Valid MST edge!
      inMST.add(to);
      visitedOrder.push(to);
      mstEdgeIds.add(edge.id);
      totalWeight += edge.weight;

      addIncidentEdges(to);

      snapshots.push({
        nodes: nodes.map(n => ({
          ...n,
          isVisited: inMST.has(n.id),
          isActive: n.id === to
        })),
        edges: edges.map(e => ({
          ...e,
          isMST: mstEdgeIds.has(e.id),
          isEvaluating: false
        })),
        description: `Edge ${from} - ${to} (weight ${edge.weight}) selected for MST. Absorbed vertex ${to}. Current total weight: ${totalWeight}.`,
        currentLine: 7,
        mstWeight: totalWeight,
        telemetry: getTelemetry()
      });
    }
  }

  // Final Snapshot
  snapshots.push({
    nodes: nodes.map(n => ({
      ...n,
      isVisited: inMST.has(n.id),
      isActive: false
    })),
    edges: edges.map(e => ({
      ...e,
      isMST: mstEdgeIds.has(e.id),
      isEvaluating: false
    })),
    description: `Prim's MST Complete! Spanned ${inMST.size} of ${nodes.length} vertices with optimal weight ${totalWeight}.`,
    currentLine: 10,
    mstWeight: totalWeight,
    telemetry: getTelemetry()
  });

  return snapshots;
}
