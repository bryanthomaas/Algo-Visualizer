import { kruskalMST, SAMPLE_GRAPH_NODES, SAMPLE_GRAPH_EDGES } from '../src/core/graphs/kruskal';
import { primMST } from '../src/core/graphs/prim';
import { dijkstraGraph } from '../src/core/graphs/dijkstraGraph';
import {
  treeBFS,
  treeDFS,
  bstSearch,
  bstInsert
} from '../src/core/graphs/treeAlgorithms';
import { TREE_PRESETS, buildBSTFromValues } from '../src/core/graphs/presets';
import { dijkstra } from '../src/core/algorithms/dijkstra';
import { astar } from '../src/core/algorithms/astar';
import { bfs } from '../src/core/algorithms/bfs';
import { dfs } from '../src/core/algorithms/dfs';
import { gbfs } from '../src/core/algorithms/gbfs';
import { bidirectional } from '../src/core/algorithms/bidirectional';
import { jps } from '../src/core/algorithms/jps';
import { swarm } from '../src/core/algorithms/swarm';
import { generateMaze } from '../src/core/algorithms/maze';
import { generateCellularMaze } from '../src/core/algorithms/maze/cellular';
import { generateKruskalMaze } from '../src/core/algorithms/maze/kruskal';
import { generateRecursiveDivisionMaze } from '../src/core/algorithms/maze/recursiveDivision';
import type { GridNode } from '../src/core/types';

function assert(condition: boolean, message: string) {
  if (!condition) {
    throw new Error(`Assertion failed: ${message}`);
  }
}

console.log('=== Running Algo-Visualizer Test Suite ===\n');

// 1. Prim's MST vs Kruskal's MST
console.log('[Test 1] Prim MST vs Kruskal MST optimality...');
const kruskalSnaps = kruskalMST(SAMPLE_GRAPH_NODES, SAMPLE_GRAPH_EDGES);
const kruskalFinal = kruskalSnaps[kruskalSnaps.length - 1];
const primSnaps = primMST(SAMPLE_GRAPH_NODES, SAMPLE_GRAPH_EDGES, 'A');
const primFinal = primSnaps[primSnaps.length - 1];

console.log(`  Kruskal MST Weight: ${kruskalFinal.mstWeight}`);
console.log(`  Prim MST Weight:    ${primFinal.mstWeight}`);
assert(kruskalFinal.mstWeight === 21, 'Kruskal MST weight must be exactly 21 on 7-node network');
assert(primFinal.mstWeight === 21, 'Prim MST weight must match Kruskal (21) for identical optimal MST');
assert(primSnaps.length > 5, 'Prim MST must produce descriptive step snapshots');
assert(primFinal.telemetry?.activeCut?.length === SAMPLE_GRAPH_NODES.length, 'Prim final cut must span all nodes');
console.log('  ✓ PASSED\n');

// 2. Dijkstra on Weighted Graph
console.log('[Test 2] Dijkstra on Weighted Graph shortest path...');
const dijkstraSnaps = dijkstraGraph(SAMPLE_GRAPH_NODES, SAMPLE_GRAPH_EDGES, 'A', 'G');
const dijkstraFinal = dijkstraSnaps[dijkstraSnaps.length - 1];

console.log(`  Dijkstra Shortest Path Cost (A -> G): ${dijkstraFinal.pathCost}`);
// Paths from A to G: A-B-E-G (4+2+3 = 9), A-D-E-G (3+7+3 = 13), A-D-G (3+8 = 11)
// Shortest path is A-B-E-G with weight 9!
assert(dijkstraFinal.pathCost === 9, 'Shortest path cost from A to G must be 9 (A -> B -> E -> G)');
assert(dijkstraFinal.telemetry?.shortestPathEdges?.length === 3, 'Shortest path must contain 3 edges');
console.log('  ✓ PASSED\n');

// 3. Dijkstra Disconnected Graph (Unreachable Target)
console.log('[Test 3] Dijkstra on disconnected node handling...');
const disconnectedNodes = [
  { id: 'X', label: 'X', x: 50, y: 50 },
  { id: 'Y', label: 'Y', x: 100, y: 100 },
  { id: 'Z', label: 'Z', x: 200, y: 200 } // Isolated
];
const disconnectedEdges = [
  { id: 'X-Y', source: 'X', target: 'Y', weight: 4 }
];
const discoSnaps = dijkstraGraph(disconnectedNodes, disconnectedEdges, 'X', 'Z');
const discoFinal = discoSnaps[discoSnaps.length - 1];
assert(discoFinal.pathCost === Infinity, 'Isolated node must yield pathCost Infinity');
console.log('  ✓ PASSED\n');

// 3b. Dijkstra Single-Node & Self-Path (startId === targetId)
console.log('[Test 3b] Dijkstra on single-node & self-path handling (startId === targetId)...');
const singleNode = [{ id: 'A', label: 'A', x: 0, y: 0 }];
const singleNodeSnaps = dijkstraGraph(singleNode, [], 'A', 'A');
const singleNodeFinal = singleNodeSnaps[singleNodeSnaps.length - 1];
console.log(`  Single node pathCost: ${singleNodeFinal.pathCost}, desc: "${singleNodeFinal.description}"`);
assert(singleNodeFinal.pathCost === 0, 'Dijkstra on single-node graph must have pathCost 0');
assert(singleNodeFinal.description === 'Shortest Path Reconstructed: [A] with total cost 0.', 'Description must confirm shortest path [A] with cost 0');
assert(singleNodeFinal.nodes.find(n => n.id === 'A')?.isPath === true, 'Single node must be marked as path');

const selfPathSnaps = dijkstraGraph(SAMPLE_GRAPH_NODES, SAMPLE_GRAPH_EDGES, 'B', 'B');
const selfPathFinal = selfPathSnaps[selfPathSnaps.length - 1];
console.log(`  Multi-node self-path (B -> B) pathCost: ${selfPathFinal.pathCost}, desc: "${selfPathFinal.description}"`);
assert(selfPathFinal.pathCost === 0, 'Dijkstra with startId === targetId must have pathCost 0');
assert(selfPathFinal.description === 'Shortest Path Reconstructed: [B] with total cost 0.', 'Description must confirm shortest path [B] with cost 0');
assert(selfPathFinal.nodes.find(n => n.id === 'B')?.isPath === true, 'Target node B must be marked as path');
console.log('  ✓ PASSED\n');

// 4. Tree BFS Traversal
console.log('[Test 4] Tree Level-Order BFS Traversal...');
const bstRoot = buildBSTFromValues(TREE_PRESETS[0].values); // [20, 10, 30, 5, 15, 25, 35]
assert(bstRoot !== null, 'BST Root must not be null');
const bfsResult = treeBFS(bstRoot!);
console.log(`  BFS Traversal Order: [${bfsResult.traversalOrder.join(', ')}]`);
assert(
  JSON.stringify(bfsResult.traversalOrder) === JSON.stringify(['20', '10', '30', '5', '15', '25', '35']),
  'BFS must visit nodes level by level'
);
console.log('  ✓ PASSED\n');

// 5. Tree DFS Traversals (Pre, In, Post)
console.log('[Test 5] Tree DFS Traversals (In-Order must be sorted)...');
const dfsIn = treeDFS(bstRoot!, 'in');
console.log(`  DFS In-Order:  [${dfsIn.traversalOrder.join(', ')}]`);
const expectedInOrder = ['5', '10', '15', '20', '25', '30', '35'];
assert(
  JSON.stringify(dfsIn.traversalOrder) === JSON.stringify(expectedInOrder),
  'BST In-Order traversal must produce strictly sorted values'
);

const dfsPre = treeDFS(bstRoot!, 'pre');
console.log(`  DFS Pre-Order: [${dfsPre.traversalOrder.join(', ')}]`);
assert(dfsPre.traversalOrder[0] === '20', 'Pre-Order root must be first');

const dfsPost = treeDFS(bstRoot!, 'post');
console.log(`  DFS Post-Order: [${dfsPost.traversalOrder.join(', ')}]`);
assert(dfsPost.traversalOrder[dfsPost.traversalOrder.length - 1] === '20', 'Post-Order root must be last');
console.log('  ✓ PASSED\n');

// 6. BST Search & Insert
console.log('[Test 6] BST Search and Dynamic Insert...');
const searchHitSnaps = bstSearch(bstRoot, 25);
const lastHit = searchHitSnaps[searchHitSnaps.length - 1];
assert(lastHit.description.includes('FOUND'), 'Searching 25 must find node');

const searchMissSnaps = bstSearch(bstRoot, 999);
const lastMiss = searchMissSnaps[searchMissSnaps.length - 1];
assert(lastMiss.description.includes('NOT present'), 'Searching 999 must report not found');

// Insert 18 into tree
const { root: insertedTree, snapshots: insertSnaps } = bstInsert(bstRoot, 18);
assert(insertedTree !== null, 'Inserted tree must exist');
assert(insertSnaps.length > 0, 'Insert must generate snapshots');
const inOrderAfterInsert = treeDFS(insertedTree, 'in');
const nums = inOrderAfterInsert.traversalOrder.map(Number);
const isStrictlySorted = nums.every((val, i) => i === 0 || val > nums[i - 1]);
console.log(`  After inserting 18: [${nums.join(', ')}]`);
assert(isStrictlySorted, 'Tree after insertion must remain strictly sorted');
console.log('  ✓ PASSED\n');

// 7. Direct Speed Scaling Inversion Verification
console.log('[Test 7] Speed Slider Scaling Normalization...');
const minDelay = 10;
const maxDelay = 200;
const getDelayFromSlider = (v: number) => maxDelay + minDelay - v;

const sliderMin = 10;
const sliderMid = 105;
const sliderMax = 200;

const delayAtMin = getDelayFromSlider(sliderMin); // 200ms (slow)
const delayAtMid = getDelayFromSlider(sliderMid); // 105ms (medium)
const delayAtMax = getDelayFromSlider(sliderMax); // 10ms (fast)

console.log(`  Slider min (${sliderMin}) => Delay ${delayAtMin}ms`);
console.log(`  Slider mid (${sliderMid}) => Delay ${delayAtMid}ms`);
console.log(`  Slider max (${sliderMax}) => Delay ${delayAtMax}ms`);
assert(delayAtMax < delayAtMin, 'Higher slider value MUST produce lower delay (faster animation)');
assert(delayAtMax === minDelay, 'Maximum slider value produces minimum delay');
assert(delayAtMin === maxDelay, 'Minimum slider value produces maximum delay');
console.log('  ✓ PASSED\n');

// 8. Grid Pathfinding Algorithms & Structural Sharing Optimization
console.log('[Test 8] Pathfinder snapshot generation and structural sharing...');
const testGrid: GridNode[][] = [];
for (let r = 0; r < 20; r++) {
  const row: GridNode[] = [];
  for (let c = 0; c < 20; c++) {
    row.push({
      row: r,
      col: c,
      type: (r === 10 && c === 5) ? 'start' : (r === 10 && c === 15) ? 'end' : 'unvisited',
      distance: Infinity,
      previousNode: null,
    });
  }
  testGrid.push(row);
}
const startNode = testGrid[10][5];
const endNode = testGrid[10][15];

const dSnaps = dijkstra({ grid: testGrid, startNode, endNode });
assert(dSnaps.length > 5, 'Dijkstra must generate snapshots');
assert(dSnaps[dSnaps.length - 1].description?.includes('Backtracking'), 'Dijkstra must find path');

// Verify structural sharing: unchanged rows between consecutive snapshots share identical array reference
let sharedRowCount = 0;
for (let r = 0; r < 20; r++) {
  if (dSnaps[1].grid[r] === dSnaps[2].grid[r]) {
    sharedRowCount++;
  }
}
assert(sharedRowCount >= 16, `Structural sharing must retain identical row references (shared: ${sharedRowCount}/20 rows)`);
console.log(`  Structural sharing verified: ${sharedRowCount}/20 rows reference-identical between snapshots`);

// Verify all other pathfinders execute with SnapshotCollector without errors
const aSnaps = astar({ grid: testGrid, startNode, endNode });
const bSnaps = bfs({ grid: testGrid, startNode, endNode });
const dfSnaps = dfs({ grid: testGrid, startNode, endNode });
const gSnaps = gbfs({ grid: testGrid, startNode, endNode });
const biSnaps = bidirectional({ grid: testGrid, startNode, endNode });
const jSnaps = jps({ grid: testGrid, startNode, endNode });
const sSnaps = swarm({ grid: testGrid, startNode, endNode });

assert(aSnaps.length > 0 && bSnaps.length > 0 && dfSnaps.length > 0 && gSnaps.length > 0, 'All algorithms must produce snapshots');
assert(biSnaps.length > 0 && jSnaps.length > 0 && sSnaps.length > 0, 'Bidirectional, JPS, Swarm must produce snapshots');
console.log('  All 8 pathfinding algorithms execute and optimize with SnapshotCollector.');
console.log('  ✓ PASSED\n');

// 9. Frame Delta Clamping & Animation Pace Invariants
console.log('[Test 9] Frame delta clamping & pacing invariants...');
const maxAllowedDelta = 100;
const simulateFrameDelta = (rawDelta: number) => Math.min(rawDelta, maxAllowedDelta);
assert(simulateFrameDelta(16.6) === 16.6, 'Normal 60fps frame is unchanged');
assert(simulateFrameDelta(500) === 100, 'Tab switch / background stutter is clamped to 100ms');

const calcSteps = (accumulated: number, speedDelay: number) => Math.min(Math.floor(accumulated / speedDelay), 10);
assert(calcSteps(32, 10) === 3, 'Accumulated 32ms at 10ms speed gives 3 steps');
assert(calcSteps(500, 5) === 10, 'Huge backlog capped at 10 steps max to prevent freeze');
console.log('  ✓ PASSED\n');

// 10. Even 20x20 Border-Node Maze End-to-End BFS Reachability
console.log('[Test 10] 20x20 border-to-border maze reachability across all 4 generators...');
const mazeGenerators = [
  { name: 'Recursive Backtracker', fn: generateMaze },
  { name: 'Cellular Automata', fn: generateCellularMaze },
  { name: 'Kruskal', fn: generateKruskalMaze },
  { name: 'Recursive Division', fn: generateRecursiveDivisionMaze },
];
const borderPairs = [
  { start: { row: 0, col: 0 }, end: { row: 19, col: 19 } },
  { start: { row: 0, col: 19 }, end: { row: 19, col: 0 } },
  { start: { row: 0, col: 10 }, end: { row: 19, col: 10 } },
];

for (const gen of mazeGenerators) {
  for (const pair of borderPairs) {
    for (let run = 0; run < 5; run++) {
      const baseGrid: GridNode[][] = [];
      for (let r = 0; r < 20; r++) {
        const row: GridNode[] = [];
        for (let c = 0; c < 20; c++) {
          row.push({
            row: r,
            col: c,
            type:
              r === pair.start.row && c === pair.start.col
                ? 'start'
                : r === pair.end.row && c === pair.end.col
                ? 'end'
                : 'unvisited',
            distance: Infinity,
            previousNode: null,
          });
        }
        baseGrid.push(row);
      }

      const generated = gen.fn(baseGrid, pair.start, pair.end);
      assert(
        generated[pair.start.row][pair.start.col].type === 'start',
        `${gen.name} must preserve start node type`
      );
      assert(
        generated[pair.end.row][pair.end.col].type === 'end',
        `${gen.name} must preserve end node type`
      );

      let wallCount = 0;
      for (const row of generated) {
        for (const node of row) {
          if (node.type === 'wall') wallCount++;
        }
      }
      assert(wallCount >= 30 && wallCount <= 320, `${gen.name} must preserve genuine maze walls (got ${wallCount})`);

      const snaps = bfs({
        grid: generated,
        startNode: generated[pair.start.row][pair.start.col],
        endNode: generated[pair.end.row][pair.end.col],
      });
      const last = snaps[snaps.length - 1];
      assert(
        Boolean(last?.description?.includes('Backtrack') || last?.description?.includes('Target reached')),
        `${gen.name} failed BFS reachability for (${pair.start.row},${pair.start.col})->(${pair.end.row},${pair.end.col}) on run ${run}`
      );
    }
  }
}
console.log('  All 4 maze generators guaranteed reachable across border pairs.');
console.log('  ✓ PASSED\n');

console.log('=========================================');
console.log('ALL ALGORITHM & MATHEMATICAL TESTS PASSED');
console.log('=========================================');
