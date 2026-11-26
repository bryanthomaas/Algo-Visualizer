import type { SortingSnapshot } from './types';

export function mergesort(inputArray: number[]): SortingSnapshot[] {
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
    description: 'Initial array state before MergeSort recursion.',
    currentLine: 1
  });

  function merge(left: number, mid: number, right: number) {
    const temp: number[] = [];
    let i = left;
    let j = mid + 1;

    snapshots.push({
      array: arrSnap,
      comparing: [i, j],
      swapping: [],
      sorted: sortedSnap,
      description: `Merging sub-arrays [${left}..${mid}] and [${mid + 1}..${right}].`,
      currentLine: 7
    });

    while (i <= mid && j <= right) {
      snapshots.push({
        array: arrSnap,
        comparing: [i, j],
        swapping: [],
        sorted: sortedSnap,
        description: `Comparing elements arr[${i}] (${arr[i]}) and arr[${j}] (${arr[j]}).`,
        currentLine: 9
      });

      if (arr[i] <= arr[j]) {
        temp.push(arr[i++]);
      } else {
        temp.push(arr[j++]);
      }
    }

    while (i <= mid) temp.push(arr[i++]);
    while (j <= right) temp.push(arr[j++]);

    const isFinalMerge = left === 0 && right === arr.length - 1;
    for (let k = 0; k < temp.length; k++) {
      const targetIdx = left + k;
      arr[targetIdx] = temp[k];
      arrSnap = [...arr];
      if (isFinalMerge) {
        sortedIndices.add(targetIdx);
        sortedSnap = Array.from(sortedIndices);
      }
      snapshots.push({
        array: arrSnap,
        comparing: [],
        swapping: [targetIdx],
        sorted: sortedSnap,
        description: `Writing sorted element ${temp[k]} back to index ${targetIdx}.`,
        currentLine: 14
      });
    }
  }

  function divide(left: number, right: number) {
    if (left < right) {
      const mid = Math.floor((left + right) / 2);
      divide(left, mid);
      divide(mid + 1, right);
      merge(left, mid, right);
    }
  }

  divide(0, arr.length - 1);

  for (let k = 0; k < arr.length; k++) sortedIndices.add(k);
  sortedSnap = Array.from(sortedIndices);
  snapshots.push({
    array: arrSnap,
    comparing: [],
    swapping: [],
    sorted: sortedSnap,
    description: 'MergeSort complete! Array successfully merged into order.',
    currentLine: 16
  });

  return snapshots;
}
