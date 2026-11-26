import type { SortingSnapshot } from './types';

export function quicksort(inputArray: number[]): SortingSnapshot[] {
  const snapshots: SortingSnapshot[] = [];
  const arr = [...inputArray];
  const sortedIndices = new Set<number>();
  let arrSnap = [...arr];
  let sortedSnap: number[] = [];

  snapshots.push({
    array: arrSnap,
    comparing: [],
    swapping: [],
    sorted: sortedSnap,
    description: 'Initial array state before QuickSort partitioning.',
    currentLine: 1
  });

  function partition(low: number, high: number): number {
    const pivot = arr[high];
    snapshots.push({
      array: arrSnap,
      comparing: [high],
      swapping: [],
      sorted: sortedSnap,
      description: `Selected pivot ${pivot} at index ${high}.`,
      currentLine: 5
    });

    let i = low - 1;

    for (let j = low; j < high; j++) {
      snapshots.push({
        array: arrSnap,
        comparing: [j, high],
        swapping: [],
        sorted: sortedSnap,
        description: `Comparing arr[${j}] (${arr[j]}) with pivot (${pivot}).`,
        currentLine: 8
      });

      if (arr[j] <= pivot) {
        i++;
        if (i !== j) {
          const temp = arr[i];
          arr[i] = arr[j];
          arr[j] = temp;
          arrSnap = [...arr];

          snapshots.push({
            array: arrSnap,
            comparing: [],
            swapping: [i, j],
            sorted: sortedSnap,
            description: `Swapped arr[${i}] and arr[${j}] to place elements ≤ pivot to the left.`,
            currentLine: 11
          });
        }
      }
    }

    const temp = arr[i + 1];
    arr[i + 1] = arr[high];
    arr[high] = temp;
    arrSnap = [...arr];

    const pivotFinalIndex = i + 1;
    sortedIndices.add(pivotFinalIndex);
    sortedSnap = Array.from(sortedIndices);

    snapshots.push({
      array: arrSnap,
      comparing: [],
      swapping: [pivotFinalIndex, high],
      sorted: sortedSnap,
      description: `Placed pivot ${pivot} into its sorted position at index ${pivotFinalIndex}.`,
      currentLine: 14
    });

    return pivotFinalIndex;
  }

  function sort(low: number, high: number) {
    if (low <= high) {
      if (low === high) {
        sortedIndices.add(low);
        sortedSnap = Array.from(sortedIndices);
        snapshots.push({
          array: arrSnap,
          comparing: [],
          swapping: [],
          sorted: sortedSnap,
          description: `Single element sub-array at index ${low} is trivially sorted.`,
          currentLine: 2
        });
        return;
      }

      const pi = partition(low, high);
      sort(low, pi - 1);
      sort(pi + 1, high);
    }
  }

  sort(0, arr.length - 1);

  // Final all-sorted snapshot
  for (let k = 0; k < arr.length; k++) sortedIndices.add(k);
  sortedSnap = Array.from(sortedIndices);
  snapshots.push({
    array: arrSnap,
    comparing: [],
    swapping: [],
    sorted: sortedSnap,
    description: 'QuickSort execution complete! All elements fully sorted.',
    currentLine: 16
  });

  return snapshots;
}
