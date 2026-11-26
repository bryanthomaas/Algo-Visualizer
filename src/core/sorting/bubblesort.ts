import type { SortingSnapshot } from './types';

export function bubblesort(inputArray: number[]): SortingSnapshot[] {
  const snapshots: SortingSnapshot[] = [];
  const arr = [...inputArray];
  const n = arr.length;
  const sortedIndices = new Set<number>();
  let arrSnap = [...arr];
  let sortedSnap: number[] = [];

  snapshots.push({
    array: arrSnap,
    comparing: [],
    swapping: [],
    sorted: sortedSnap,
    description: 'Initial state before BubbleSort pairwise iterations.',
    currentLine: 1
  });

  for (let i = 0; i < n - 1; i++) {
    let swapped = false;
    for (let j = 0; j < n - i - 1; j++) {
      snapshots.push({
        array: arrSnap,
        comparing: [j, j + 1],
        swapping: [],
        sorted: sortedSnap,
        description: `Comparing adjacent pairs arr[${j}] (${arr[j]}) and arr[${j + 1}] (${arr[j + 1]}).`,
        currentLine: 4
      });

      if (arr[j] > arr[j + 1]) {
        const temp = arr[j];
        arr[j] = arr[j + 1];
        arr[j + 1] = temp;
        swapped = true;
        arrSnap = [...arr];

        snapshots.push({
          array: arrSnap,
          comparing: [],
          swapping: [j, j + 1],
          sorted: sortedSnap,
          description: `Swapped arr[${j}] and arr[${j + 1}] to bubble larger value rightward.`,
          currentLine: 7
        });
      }
    }

    sortedIndices.add(n - i - 1);
    sortedSnap = Array.from(sortedIndices);
    if (!swapped) break;
  }

  for (let k = 0; k < n; k++) sortedIndices.add(k);
  sortedSnap = Array.from(sortedIndices);
  snapshots.push({
    array: arrSnap,
    comparing: [],
    swapping: [],
    sorted: sortedSnap,
    description: 'BubbleSort complete! All inversions resolved.',
    currentLine: 10
  });

  return snapshots;
}
