import type { AlgorithmProps, GridNode, Snapshot } from '../types';
import { getWeight } from '../types';
import { SnapshotCollector } from '../snapshotHelper';

export function dijkstra({ grid, startNode, endNode }: AlgorithmProps): Snapshot[] {
  const collector = new SnapshotCollector();
  const visitedNodesInOrder: GridNode[] = [];
  
  // Clone grid to avoid mutating the original until we want to
  const currentGrid = grid.map(row => row.map(node => ({ ...node })));
  const start = currentGrid[startNode.row][startNode.col];
  start.distance = 0;

  // Maintain active frontier instead of sorting all 400 grid cells every step
  const openList: GridNode[] = [start];

  const takeSnapshot = (line: number, activeNodes: GridNode[], desc: string) => {
    collector.take(
      line,
      activeNodes.map(n => ({ row: n.row, col: n.col })),
      currentGrid,
      desc
    );
  };

  takeSnapshot(1, [], "Initialize distances");

  let reachedTarget = false;
  while (openList.length > 0) {
    let minIdx = 0;
    for (let i = 1; i < openList.length; i++) {
      if (openList[i].distance < openList[minIdx].distance) {
        minIdx = i;
      }
    }
    const closestNode = openList[minIdx];
    openList[minIdx] = openList[openList.length - 1];
    openList.pop();

    if (closestNode.isVisited || closestNode.type === 'wall') continue;

    if (closestNode.distance === Infinity) {
      break;
    }
    
    closestNode.isEvaluating = true;
    takeSnapshot(3, [closestNode], `Evaluating node at [${closestNode.row}, ${closestNode.col}]`);
    closestNode.isEvaluating = false;

    closestNode.isVisited = true;
    
    visitedNodesInOrder.push(closestNode);
    
    if (closestNode.row === endNode.row && closestNode.col === endNode.col) {
      reachedTarget = true;
      takeSnapshot(5, [closestNode], "Target reached!");
      break;
    }
    
    updateUnvisitedNeighbors(closestNode, currentGrid, openList);
    takeSnapshot(6, [closestNode], "Updated neighbors of current node");
  }

  if (!reachedTarget) {
    takeSnapshot(8, [], "Trapped! Target unreachable.");
  }

  // Backtrack to find the shortest path
  let currentNode: GridNode | null = currentGrid[endNode.row][endNode.col];
  const path: GridNode[] = [];
  if (currentNode.previousNode !== null || (currentNode.row === startNode.row && currentNode.col === startNode.col)) {
      while (currentNode !== null) {
        path.unshift(currentNode);
        currentNode.isPath = true;
        currentNode = currentNode.previousNode;
        takeSnapshot(9, [], "Backtracking path...");
      }
  }

  return collector.getSnapshots();
}

function updateUnvisitedNeighbors(node: GridNode, grid: GridNode[][], openList: GridNode[]) {
  const unvisitedNeighbors = getUnvisitedNeighbors(node, grid);
  for (const neighbor of unvisitedNeighbors) {
    if (neighbor.type === 'wall') continue;
    const nextDist = node.distance + getWeight(neighbor.type);
    if (nextDist < neighbor.distance) {
      const wasUnqueued = neighbor.distance === Infinity;
      neighbor.distance = nextDist;
      neighbor.previousNode = node;
      if (wasUnqueued) {
        openList.push(neighbor);
      }
    }
  }
}

function getUnvisitedNeighbors(node: GridNode, grid: GridNode[][]) {
  const neighbors: GridNode[] = [];
  const { col, row } = node;
  if (row > 0) neighbors.push(grid[row - 1][col]);
  if (row < grid.length - 1) neighbors.push(grid[row + 1][col]);
  if (col > 0) neighbors.push(grid[row][col - 1]);
  if (col < grid[0].length - 1) neighbors.push(grid[row][col + 1]);
  return neighbors.filter(neighbor => !neighbor.isVisited && neighbor.type !== 'start');
}
