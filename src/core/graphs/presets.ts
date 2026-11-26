import type { GraphNode, GraphEdge, TreeNode } from './types';
import { layoutTree } from './treeAlgorithms';

export interface GraphPreset {
  id: string;
  name: string;
  description: string;
  nodes: GraphNode[];
  edges: GraphEdge[];
}

export const GRAPH_PRESETS: GraphPreset[] = [
  {
    id: 'network-7',
    name: 'Network 7-Node',
    description: 'Standard 7-vertex distributed topology with 10 weighted edges.',
    nodes: [
      { id: 'A', label: 'A', x: 120, y: 100 },
      { id: 'B', label: 'B', x: 280, y: 70 },
      { id: 'C', label: 'C', x: 440, y: 100 },
      { id: 'D', label: 'D', x: 100, y: 260 },
      { id: 'E', label: 'E', x: 280, y: 240 },
      { id: 'F', label: 'F', x: 460, y: 260 },
      { id: 'G', label: 'G', x: 280, y: 380 }
    ],
    edges: [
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
    ]
  },
  {
    id: 'complete-k5',
    name: 'Complete K5',
    description: 'Pentagonal complete graph where every vertex connects to all others.',
    nodes: [
      { id: 'A', label: 'A', x: 280, y: 60 },
      { id: 'B', label: 'B', x: 450, y: 170 },
      { id: 'C', label: 'C', x: 385, y: 370 },
      { id: 'D', label: 'D', x: 175, y: 370 },
      { id: 'E', label: 'E', x: 110, y: 170 }
    ],
    edges: [
      { id: 'A-B', source: 'A', target: 'B', weight: 2 },
      { id: 'A-C', source: 'A', target: 'C', weight: 9 },
      { id: 'A-D', source: 'A', target: 'D', weight: 8 },
      { id: 'A-E', source: 'A', target: 'E', weight: 5 },
      { id: 'B-C', source: 'B', target: 'C', weight: 3 },
      { id: 'B-D', source: 'B', target: 'D', weight: 7 },
      { id: 'B-E', source: 'B', target: 'E', weight: 6 },
      { id: 'C-D', source: 'C', target: 'D', weight: 4 },
      { id: 'C-E', source: 'C', target: 'E', weight: 1 },
      { id: 'D-E', source: 'D', target: 'E', weight: 3 }
    ]
  },
  {
    id: 'grid-6',
    name: 'Bipartite Grid',
    description: '2x3 grid topology with horizontal, vertical, and cross highway links.',
    nodes: [
      { id: 'A', label: 'A', x: 140, y: 110 },
      { id: 'B', label: 'B', x: 280, y: 110 },
      { id: 'C', label: 'C', x: 420, y: 110 },
      { id: 'D', label: 'D', x: 140, y: 310 },
      { id: 'E', label: 'E', x: 280, y: 310 },
      { id: 'F', label: 'F', x: 420, y: 310 }
    ],
    edges: [
      { id: 'A-B', source: 'A', target: 'B', weight: 3 },
      { id: 'B-C', source: 'B', target: 'C', weight: 4 },
      { id: 'A-D', source: 'A', target: 'D', weight: 6 },
      { id: 'B-E', source: 'B', target: 'E', weight: 2 },
      { id: 'C-F', source: 'C', target: 'F', weight: 5 },
      { id: 'D-E', source: 'D', target: 'E', weight: 1 },
      { id: 'E-F', source: 'E', target: 'F', weight: 7 },
      { id: 'B-D', source: 'B', target: 'D', weight: 5 },
      { id: 'B-F', source: 'B', target: 'F', weight: 8 }
    ]
  },
  {
    id: 'ring-6',
    name: 'Ring / Cycle',
    description: 'Hexagonal perimeter ring with interior cross chords.',
    nodes: [
      { id: 'A', label: 'A', x: 280, y: 70 },
      { id: 'B', label: 'B', x: 440, y: 150 },
      { id: 'C', label: 'C', x: 440, y: 310 },
      { id: 'D', label: 'D', x: 280, y: 390 },
      { id: 'E', label: 'E', x: 120, y: 310 },
      { id: 'F', label: 'F', x: 120, y: 150 }
    ],
    edges: [
      { id: 'A-B', source: 'A', target: 'B', weight: 4 },
      { id: 'B-C', source: 'B', target: 'C', weight: 3 },
      { id: 'C-D', source: 'C', target: 'D', weight: 6 },
      { id: 'D-E', source: 'D', target: 'E', weight: 2 },
      { id: 'E-F', source: 'E', target: 'F', weight: 5 },
      { id: 'F-A', source: 'F', target: 'A', weight: 3 },
      { id: 'A-D', source: 'A', target: 'D', weight: 7 },
      { id: 'B-E', source: 'B', target: 'E', weight: 8 }
    ]
  }
];

export function buildBSTFromValues(values: number[]): TreeNode | null {
  if (values.length === 0) return null;

  let root: TreeNode | null = null;

  for (const val of values) {
    if (!root) {
      root = { id: `node_${val}`, value: val, x: 290, y: 55 };
    } else {
      let curr = root;
      while (true) {
        if (val < curr.value) {
          if (!curr.left) {
            curr.left = { id: `node_${val}`, value: val, x: 0, y: 0 };
            break;
          }
          curr = curr.left;
        } else if (val > curr.value) {
          if (!curr.right) {
            curr.right = { id: `node_${val}`, value: val, x: 0, y: 0 };
            break;
          }
          curr = curr.right;
        } else {
          // Duplicate, skip
          break;
        }
      }
    }
  }

  layoutTree(root);
  return root;
}

export interface TreePreset {
  id: string;
  name: string;
  description: string;
  values: number[];
}

export const TREE_PRESETS: TreePreset[] = [
  {
    id: 'balanced-bst',
    name: 'Balanced BST',
    description: 'Perfect 3-level binary search tree with 7 nodes.',
    values: [20, 10, 30, 5, 15, 25, 35]
  },
  {
    id: 'large-bst',
    name: 'Binary Search Tree (9-Node)',
    description: 'Rich search tree demonstrating left and right branching with depth 4.',
    values: [50, 30, 70, 20, 40, 60, 80, 10, 45]
  },
  {
    id: 'skewed-bst',
    name: 'Right-Skewed Tree',
    description: 'Degenerate linked-list tree illustrating worst-case depth.',
    values: [10, 20, 30, 40, 50]
  }
];
