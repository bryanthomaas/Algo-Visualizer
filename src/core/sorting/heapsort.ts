import type { SortingSnapshot } from './types';

export function heapsort(inputArray: number[]): SortingSnapshot[] {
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
    description: 'Initial state before Max-Heap construction.',
    currentLine: 1
  });

  function heapify(size: number, rootIdx: number) {
    let largest = rootIdx;
    const left = 2 * rootIdx + 1;
    const right = 2 * rootIdx + 2;

    if (left < size) {
      snapshots.push({
        array: arrSnap,
        comparing: [largest, left],
        swapping: [],
        sorted: sortedSnap,
        description: `Comparing parent node ${arr[largest]} with left child ${arr[left]}.`,
        currentLine: 8
      });
      if (arr[left] > arr[largest]) {
        largest = left;
      }
    }

    if (right < size) {
      snapshots.push({
        array: arrSnap,
        comparing: [largest, right],
        swapping: [],
        sorted: sortedSnap,
        description: `Comparing current largest ${arr[largest]} with right child ${arr[right]}.`,
        currentLine: 10
      });
      if (arr[right] > arr[largest]) {
        largest = right;
      }
    }

    if (largest !== rootIdx) {
      const temp = arr[rootIdx];
      arr[rootIdx] = arr[largest];
      arr[largest] = temp;
      arrSnap = [...arr];

      snapshots.push({
        array: arrSnap,
        comparing: [],
        swapping: [rootIdx, largest],
        sorted: sortedSnap,
        description: `Heap invariant violated: swapping parent ${arr[largest]} with child ${arr[rootIdx]}.`,
        currentLine: 12
      });

      heapify(size, largest);
    }
  }

  // Build max heap
  for (let i = Math.floor(n / 2) - 1; i >= 0; i--) {
    heapify(n, i);
  }

  // Extract elements from heap one by one
  for (let i = n - 1; i > 0; i--) {
    const temp = arr[0];
    arr[0] = arr[i];
    arr[i] = temp;
    arrSnap = [...arr];
    sortedIndices.add(i);
    sortedSnap = Array.from(sortedIndices);

    snapshots.push({
      array: arrSnap,
      comparing: [],
      swapping: [0, i],
      sorted: sortedSnap,
      description: `Extracted max element ${arr[i]} from heap root to sorted index ${i}.`,
      currentLine: 15
    });

    heapify(i, 0);
  }

  sortedIndices.add(0);
  sortedSnap = Array.from(sortedIndices);
  snapshots.push({
    array: arrSnap,
    comparing: [],
    swapping: [],
    sorted: sortedSnap,
    description: 'HeapSort complete! All elements organized through max-heap extraction.',
    currentLine: 17
  });

  return snapshots;
}
