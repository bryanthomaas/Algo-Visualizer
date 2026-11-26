export interface SortingSnapshot {
  array: number[];
  comparing: number[];     // indices actively being compared (amber highlight)
  swapping: number[];      // indices actively being swapped or written (rose highlight)
  sorted: number[];        // indices confirmed in final sorted position (emerald highlight)
  description: string;
  currentLine: number;
}

export type SortingAlgorithmType = 'QuickSort' | 'MergeSort' | 'HeapSort' | 'RadixSort' | 'BubbleSort';

export interface SortingAlgoProps {
  array: number[];
}
