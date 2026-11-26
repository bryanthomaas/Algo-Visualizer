import type { GridNode, Snapshot } from './types';

export class SnapshotCollector {
  private snapshots: Snapshot[] = [];
  private lastSnapshotGrid: GridNode[][] | null = null;

  public take(
    line: number,
    activeNodes: { row: number; col: number }[],
    currentGrid: GridNode[][],
    desc: string,
    queue: { row: number; col: number }[] = []
  ) {
    const grid = this.createGridSnapshot(currentGrid);
    this.snapshots.push({
      grid,
      activeNodes,
      currentLine: line,
      queue,
      description: desc
    });
  }

  public getSnapshots(): Snapshot[] {
    return this.snapshots;
  }

  private createGridSnapshot(currentGrid: GridNode[][]): GridNode[][] {
    if (!this.lastSnapshotGrid) {
      const initial = currentGrid.map((row) => row.map((node) => ({ ...node })));
      this.lastSnapshotGrid = initial;
      return initial;
    }

    let gridChanged = false;
    const prevGrid = this.lastSnapshotGrid;
    const rows = currentGrid.length;
    const newGrid: GridNode[][] = new Array(rows);

    for (let r = 0; r < rows; r++) {
      const prevRow = prevGrid[r];
      const currRow = currentGrid[r];
      let rowChanged = false;
      let newRow: GridNode[] = prevRow;

      const cols = currRow.length;
      for (let c = 0; c < cols; c++) {
        const prevNode = prevRow[c];
        const currNode = currRow[c];

        if (
          prevNode.type !== currNode.type ||
          Boolean(prevNode.isEvaluating) !== Boolean(currNode.isEvaluating) ||
          Boolean(prevNode.isVisited) !== Boolean(currNode.isVisited) ||
          Boolean(prevNode.isPath) !== Boolean(currNode.isPath) ||
          prevNode.distance !== currNode.distance
        ) {
          if (!rowChanged) {
            rowChanged = true;
            newRow = [...prevRow];
          }
          newRow[c] = { ...currNode };
        }
      }

      if (rowChanged) {
        gridChanged = true;
        newGrid[r] = newRow;
      } else {
        newGrid[r] = prevRow;
      }
    }

    const result = gridChanged ? newGrid : prevGrid;
    this.lastSnapshotGrid = result;
    return result;
  }
}
