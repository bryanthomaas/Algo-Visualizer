import type { SortingSnapshot } from './types';

export function radixsort(inputArray: number[]): SortingSnapshot[] {
  const snapshots: SortingSnapshot[] = [];
  const arr = [...inputArray];
  const n = arr.length;
  const sortedIndices = new Set<number>();

  snapshots.push({
    array: [...arr],
    comparing: [],
    swapping: [],
    sorted: [],
    description: 'Initial state before Least-Significant-Digit (LSD) Radix Sort.',
    currentLine: 1
  });

  const maxVal = Math.max(...arr, 1);

  for (let exp = 1; Math.floor(maxVal / exp) > 0; exp *= 10) {
    const output = new Array(n).fill(0);
    const count = new Array(10).fill(0);

    snapshots.push({
      array: [...arr],
      comparing: [],
      swapping: [],
      sorted: [],
      description: `Counting buckets for digit place value exponent ${exp}.`,
      currentLine: 4
    });

    for (let i = 0; i < n; i++) {
      const digit = Math.floor(arr[i] / exp) % 10;
      count[digit]++;
    }

    for (let i = 1; i < 10; i++) {
      count[i] += count[i - 1];
    }

    for (let i = n - 1; i >= 0; i--) {
      const digit = Math.floor(arr[i] / exp) % 10;
      const targetPos = count[digit] - 1;
      output[targetPos] = arr[i];
      count[digit]--;

      snapshots.push({
        array: [...arr],
        comparing: [i],
        swapping: [targetPos],
        sorted: [],
        description: `Placing value ${arr[i]} into bucket position ${targetPos} based on digit ${digit}.`,
        currentLine: 9
      });
    }

    for (let i = 0; i < n; i++) {
      arr[i] = output[i];
      snapshots.push({
        array: [...arr],
        comparing: [],
        swapping: [i],
        sorted: [],
        description: `Updating primary array with radix-pass ordered value ${arr[i]} at index ${i}.`,
        currentLine: 12
      });
    }
  }

  for (let k = 0; k < arr.length; k++) sortedIndices.add(k);
  snapshots.push({
    array: [...arr],
    comparing: [],
    swapping: [],
    sorted: Array.from(sortedIndices),
    description: 'RadixSort complete! Non-comparative digit distribution completed in O(nk) time.',
    currentLine: 14
  });

  return snapshots;
}
