import type { TreeNode, GraphNode, GraphEdge, GraphSnapshot } from './types';

/**
 * Assigns hierarchical coordinates to tree nodes based on recursive interval halving.
 */
export function layoutTree(root: TreeNode | null, width = 580, _height = 440): void {
  if (!root) return;

  function assign(node: TreeNode, xMin: number, xMax: number, depth: number) {
    node.x = Math.round((xMin + xMax) / 2);
    node.y = 55 + depth * 75;
    node.depth = depth;

    if (node.left) {
      assign(node.left, xMin, node.x, depth + 1);
    }
    if (node.right) {
      assign(node.right, node.x, xMax, depth + 1);
    }
  }

  assign(root, 20, width - 20, 0);
}

/**
 * Converts a TreeNode tree structure into flattened GraphNode[] and GraphEdge[] for SVG rendering.
 */
export function treeToGraphRepresentation(root: TreeNode | null): { nodes: GraphNode[]; edges: GraphEdge[] } {
  const nodes: GraphNode[] = [];
  const edges: GraphEdge[] = [];
  if (!root) return { nodes, edges };

  function traverse(curr: TreeNode) {
    nodes.push({
      id: curr.id,
      label: String(curr.value),
      x: curr.x,
      y: curr.y,
      isActive: curr.isEvaluating,
      isVisited: curr.isVisited,
      isTarget: curr.isTarget
    });

    if (curr.left) {
      edges.push({
        id: `${curr.id}-${curr.left.id}`,
        source: curr.id,
        target: curr.left.id,
        weight: 1
      });
      traverse(curr.left);
    }
    if (curr.right) {
      edges.push({
        id: `${curr.id}-${curr.right.id}`,
        source: curr.id,
        target: curr.right.id,
        weight: 1
      });
      traverse(curr.right);
    }
  }

  traverse(root);
  return { nodes, edges };
}

/**
 * Clones a TreeNode tree deeply.
 */
export function cloneTree(root: TreeNode | null): TreeNode | null {
  if (!root) return null;
  return {
    ...root,
    left: cloneTree(root.left || null),
    right: cloneTree(root.right || null)
  };
}

/**
 * Tree BFS (Level-Order Traversal) with FIFO Queue telemetry.
 */
export function treeBFS(root: TreeNode): { snapshots: GraphSnapshot[]; traversalOrder: string[] } {
  const snapshots: GraphSnapshot[] = [];
  const traversalOrder: string[] = [];
  layoutTree(root);

  const baseTree = cloneTree(root)!;
  const { nodes: baseNodes, edges: baseEdges } = treeToGraphRepresentation(baseTree);

  const queue: TreeNode[] = [root];
  const visitedIds = new Set<string>();

  const getSnapshot = (
    activeId: string | null,
    desc: string,
    line: number,
    queueIds: string[]
  ): GraphSnapshot => {
    return {
      nodes: baseNodes.map(n => ({
        ...n,
        isVisited: visitedIds.has(n.id),
        isActive: n.id === activeId
      })),
      edges: baseEdges.map(e => ({ ...e })),
      description: desc,
      currentLine: line,
      telemetry: {
        queue: queueIds.map(id => `Node(${id})`),
        visitedOrder: [...traversalOrder]
      }
    };
  };

  snapshots.push(
    getSnapshot(
      null,
      `Tree BFS Initialized: Root node ${root.value} enqueued into FIFO Queue.`,
      1,
      [String(root.value)]
    )
  );

  while (queue.length > 0) {
    const current = queue.shift()!;
    visitedIds.add(current.id);
    traversalOrder.push(String(current.value));

    // Snapshot: Dequeued & Evaluating
    snapshots.push(
      getSnapshot(
        current.id,
        `Dequeued Node ${current.value} from FIFO queue. Visiting node.`,
        4,
        queue.map(n => String(n.value))
      )
    );

    if (current.left) {
      queue.push(current.left);
      snapshots.push(
        getSnapshot(
          current.id,
          `Enqueued Left Child Node ${current.left.value} into FIFO queue.`,
          7,
          queue.map(n => String(n.value))
        )
      );
    }

    if (current.right) {
      queue.push(current.right);
      snapshots.push(
        getSnapshot(
          current.id,
          `Enqueued Right Child Node ${current.right.value} into FIFO queue.`,
          9,
          queue.map(n => String(n.value))
        )
      );
    }
  }

  // Final Snapshot
  snapshots.push({
    nodes: baseNodes.map(n => ({
      ...n,
      isVisited: true,
      isActive: false
    })),
    edges: baseEdges.map(e => ({ ...e })),
    description: `Tree BFS Complete! Visited order: [${traversalOrder.join(' → ')}].`,
    currentLine: 12,
    telemetry: {
      queue: [],
      visitedOrder: [...traversalOrder]
    }
  });

  return { snapshots, traversalOrder };
}

/**
 * Tree DFS (Pre-Order, In-Order, Post-Order) with Call Stack telemetry.
 */
export function treeDFS(
  root: TreeNode,
  order: 'pre' | 'in' | 'post' = 'pre'
): { snapshots: GraphSnapshot[]; traversalOrder: string[] } {
  const snapshots: GraphSnapshot[] = [];
  const traversalOrder: string[] = [];
  layoutTree(root);

  const baseTree = cloneTree(root)!;
  const { nodes: baseNodes, edges: baseEdges } = treeToGraphRepresentation(baseTree);

  const visitedIds = new Set<string>();
  const callStack: string[] = [];

  const getSnapshot = (
    activeId: string | null,
    desc: string,
    line: number
  ): GraphSnapshot => {
    return {
      nodes: baseNodes.map(n => ({
        ...n,
        isVisited: visitedIds.has(n.id),
        isActive: n.id === activeId
      })),
      edges: baseEdges.map(e => ({ ...e })),
      description: desc,
      currentLine: line,
      telemetry: {
        stack: [...callStack],
        visitedOrder: [...traversalOrder]
      }
    };
  };

  const orderLabels = {
    pre: 'Pre-Order (Root → Left → Right)',
    in: 'In-Order (Left → Root → Right)',
    post: 'Post-Order (Left → Right → Root)'
  };

  snapshots.push(
    getSnapshot(
      null,
      `Tree DFS ${orderLabels[order]} Initialized. Calling dfs(root: ${root.value}).`,
      1
    )
  );

  function dfs(curr: TreeNode | null) {
    if (!curr) return;

    callStack.push(`dfs(${curr.value})`);
    snapshots.push(
      getSnapshot(
        curr.id,
        `Pushed dfs(${curr.value}) onto Call Stack. Stack depth: ${callStack.length}.`,
        2
      )
    );

    if (order === 'pre') {
      visitedIds.add(curr.id);
      traversalOrder.push(String(curr.value));
      snapshots.push(
        getSnapshot(
          curr.id,
          `Pre-Order: Visited Node ${curr.value}. Traversal: [${traversalOrder.join(', ')}].`,
          4
        )
      );
    }

    if (curr.left) {
      snapshots.push(
        getSnapshot(curr.id, `Traversing Left subtree of Node ${curr.value}.`, 5)
      );
      dfs(curr.left);
    }

    if (order === 'in') {
      visitedIds.add(curr.id);
      traversalOrder.push(String(curr.value));
      snapshots.push(
        getSnapshot(
          curr.id,
          `In-Order: Visited Node ${curr.value}. Traversal: [${traversalOrder.join(', ')}].`,
          7
        )
      );
    }

    if (curr.right) {
      snapshots.push(
        getSnapshot(curr.id, `Traversing Right subtree of Node ${curr.value}.`, 8)
      );
      dfs(curr.right);
    }

    if (order === 'post') {
      visitedIds.add(curr.id);
      traversalOrder.push(String(curr.value));
      snapshots.push(
        getSnapshot(
          curr.id,
          `Post-Order: Visited Node ${curr.value}. Traversal: [${traversalOrder.join(', ')}].`,
          10
        )
      );
    }

    callStack.pop();
    snapshots.push(
      getSnapshot(
        curr.id,
        `Popped dfs(${curr.value}) from Call Stack. Returned to parent caller.`,
        11
      )
    );
  }

  dfs(root);

  snapshots.push({
    nodes: baseNodes.map(n => ({
      ...n,
      isVisited: true,
      isActive: false
    })),
    edges: baseEdges.map(e => ({ ...e })),
    description: `Tree DFS (${order.toUpperCase()}) Complete! Traversal order: [${traversalOrder.join(' → ')}].`,
    currentLine: 12,
    telemetry: {
      stack: [],
      visitedOrder: [...traversalOrder]
    }
  });

  return { snapshots, traversalOrder };
}

/**
 * BST Search: Searches for a value in Binary Search Tree, emitting snapshot comparisons.
 */
export function bstSearch(root: TreeNode | null, targetVal: number): GraphSnapshot[] {
  const snapshots: GraphSnapshot[] = [];
  if (!root) return snapshots;

  layoutTree(root);
  const baseTree = cloneTree(root)!;
  const { nodes: baseNodes, edges: baseEdges } = treeToGraphRepresentation(baseTree);

  let curr: TreeNode | null = root;
  const searchPath: string[] = [];

  snapshots.push({
    nodes: baseNodes.map(n => ({ ...n })),
    edges: baseEdges.map(e => ({ ...e })),
    description: `BST Search Initialized: Searching for key ${targetVal} starting at root (${root.value}).`,
    currentLine: 1,
    telemetry: { queue: [`Target: ${targetVal}`] }
  });

  let found = false;

  while (curr) {
    searchPath.push(curr.id);

    // Comparison snapshot
    if (curr.value === targetVal) {
      found = true;
      snapshots.push({
        nodes: baseNodes.map(n => ({
          ...n,
          isActive: n.id === curr!.id,
          isTarget: n.id === curr!.id
        })),
        edges: baseEdges.map(e => ({ ...e })),
        description: `Target ${targetVal} FOUND at Node ${curr.id}! Key comparison matched.`,
        currentLine: 4,
        telemetry: {
          queue: [`Found: ${targetVal}`],
          visitedOrder: [...searchPath]
        }
      });
      break;
    } else if (targetVal < curr.value) {
      snapshots.push({
        nodes: baseNodes.map(n => ({
          ...n,
          isActive: n.id === curr!.id
        })),
        edges: baseEdges.map(e => ({ ...e })),
        description: `Key ${targetVal} < ${curr.value}: branching to LEFT subtree.`,
        currentLine: 6,
        telemetry: {
          queue: [`Target: ${targetVal} < ${curr.value}`],
          visitedOrder: [...searchPath]
        }
      });
      curr = curr.left || null;
    } else {
      snapshots.push({
        nodes: baseNodes.map(n => ({
          ...n,
          isActive: n.id === curr!.id
        })),
        edges: baseEdges.map(e => ({ ...e })),
        description: `Key ${targetVal} > ${curr.value}: branching to RIGHT subtree.`,
        currentLine: 8,
        telemetry: {
          queue: [`Target: ${targetVal} > ${curr.value}`],
          visitedOrder: [...searchPath]
        }
      });
      curr = curr.right || null;
    }
  }

  if (!found) {
    snapshots.push({
      nodes: baseNodes.map(n => ({ ...n })),
      edges: baseEdges.map(e => ({ ...e })),
      description: `Search Terminated: Key ${targetVal} is NOT present in this Binary Search Tree.`,
      currentLine: 10,
      telemetry: {
        queue: [`Not Found: ${targetVal}`],
        visitedOrder: [...searchPath]
      }
    });
  }

  return snapshots;
}

/**
 * BST Insert: Inserts a new value into BST, returning the updated tree and step-by-step snapshots.
 */
export function bstInsert(
  root: TreeNode | null,
  value: number
): { root: TreeNode; snapshots: GraphSnapshot[] } {
  const snapshots: GraphSnapshot[] = [];

  if (!root) {
    const newRoot: TreeNode = {
      id: String(value),
      value,
      x: 290,
      y: 55,
      isNew: true
    };
    snapshots.push({
      nodes: [{ id: newRoot.id, label: String(value), x: 290, y: 55, isActive: true }],
      edges: [],
      description: `Created new root node with key ${value}.`,
      currentLine: 1
    });
    return { root: newRoot, snapshots };
  }

  const workingTree = cloneTree(root)!;
  layoutTree(workingTree);

  let curr: TreeNode = workingTree;
  const newId = `node_${value}_${Date.now()}`;

  while (true) {
    if (value === curr.value) {
      const { nodes, edges } = treeToGraphRepresentation(workingTree);
      snapshots.push({
        nodes,
        edges,
        description: `Key ${value} already exists in BST. Duplicates ignored.`,
        currentLine: 2
      });
      return { root: workingTree, snapshots };
    } else if (value < curr.value) {
      if (!curr.left) {
        curr.left = {
          id: newId,
          value,
          x: curr.x - 40,
          y: curr.y + 70,
          isNew: true
        };
        break;
      }
      curr = curr.left;
    } else {
      if (!curr.right) {
        curr.right = {
          id: newId,
          value,
          x: curr.x + 40,
          y: curr.y + 70,
          isNew: true
        };
        break;
      }
      curr = curr.right;
    }
  }

  layoutTree(workingTree);
  const { nodes, edges } = treeToGraphRepresentation(workingTree);

  snapshots.push({
    nodes: nodes.map(n => ({
      ...n,
      isActive: n.id === newId
    })),
    edges,
    description: `Inserted key ${value} into BST at proper sorted position.`,
    currentLine: 9
  });

  return { root: workingTree, snapshots };
}
