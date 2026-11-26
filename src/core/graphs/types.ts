export interface TreeNode {
  id: string;
  value: number;
  x: number;
  y: number;
  left?: TreeNode | null;
  right?: TreeNode | null;
  isEvaluating?: boolean;
  isTarget?: boolean;
  isNew?: boolean;
  isVisited?: boolean;
  depth?: number;
}

export interface GraphNode {
  id: string;
  label: string;
  x: number;
  y: number;
  isVisited?: boolean;
  isActive?: boolean;
  distance?: number;
  isStart?: boolean;
  isTarget?: boolean;
  isPath?: boolean;
  componentId?: string;
}

export interface GraphEdge {
  id: string;
  source: string;
  target: string;
  weight: number;
  isMST?: boolean;
  isEvaluating?: boolean;
  isDiscarded?: boolean;
  isShortestPath?: boolean;
}

export interface GraphTelemetry {
  pq?: { item: string; priority: number }[];
  queue?: string[];
  stack?: string[];
  distances?: Record<string, number>;
  activeCut?: string[];
  visitedOrder?: string[];
  shortestPathEdges?: string[];
  disjointSets?: Record<string, string[]>;
}

export interface GraphSnapshot {
  nodes: GraphNode[];
  edges: GraphEdge[];
  description: string;
  currentLine: number;
  mstWeight?: number;
  pathCost?: number;
  telemetry?: GraphTelemetry;
}

export type GraphAlgorithmType = 'Kruskal' | 'Prim' | 'Dijkstra (Graph)';
export type TreeAlgorithmType = 'Tree BFS' | 'Tree DFS' | 'BST Search';
