import React from 'react';
import { cn } from '../../utils/cn';
import type { SortingAlgorithmType } from '../../core/sorting/types';

export interface SortingMetric {
  ops: number;
  comparisons: number;
  swaps: number;
}

interface SortingLeaderboardProps {
  metrics: Record<SortingAlgorithmType, SortingMetric | null>;
  currentAlgorithm: SortingAlgorithmType;
  arraySize: number;
  onSelectAlgorithm?: (algo: SortingAlgorithmType) => void;
}

const SORT_ALGORITHMS: SortingAlgorithmType[] = ['QuickSort', 'MergeSort', 'HeapSort', 'RadixSort', 'BubbleSort'];

export const SortingLeaderboard: React.FC<SortingLeaderboardProps> = React.memo(({
  metrics,
  currentAlgorithm,
  arraySize,
  onSelectAlgorithm
}) => {
  const sortedAlgorithms = [...SORT_ALGORITHMS].sort((a, b) => {
    const metricA = metrics[a];
    const metricB = metrics[b];
    if (metricA === null && metricB === null) return 0;
    if (metricA === null) return 1;
    if (metricB === null) return -1;
    return metricA.ops - metricB.ops;
  });

  const isOptimalAlgo = currentAlgorithm === 'QuickSort' || currentAlgorithm === 'MergeSort' || currentAlgorithm === 'HeapSort';

  return (
    <div className="flex flex-col gap-3 p-4">
      <div className="flex items-center justify-between border-b border-white/12 pb-2">
        <span className="text-xs font-semibold uppercase tracking-wider text-slate-100">
          Leaderboard
        </span>
        <span className="text-xs font-mono text-slate-300">
          N={arraySize}
        </span>
      </div>

      {/* Optimality Guarantee Pill in Leaderboard Area */}
      <div className="px-3 py-1.5 rounded-xl glass-panel text-xs font-mono text-slate-300 flex items-center justify-between shadow-sm">
        <span>Bound</span>
        <span className={cn(
          "font-semibold",
          isOptimalAlgo ? "text-emerald-300" : currentAlgorithm === 'RadixSort' ? "text-sky-300" : "text-amber-300"
        )}>
          {isOptimalAlgo ? "Optimal O(N log N)" : currentAlgorithm === 'RadixSort' ? "Linear O(N · K)" : "Quadratic O(N²)"}
        </span>
      </div>

      <div className="flex justify-between items-center text-xs font-medium text-slate-300 px-1">
        <span>Algorithm</span>
        <div className="flex gap-2.5">
          <span className="text-right w-10">Swaps</span>
          <span className="text-right w-11">Total</span>
        </div>
      </div>

      <div className="flex flex-col gap-1.5 overflow-y-auto">
        {sortedAlgorithms.map((algo, index) => {
          const metric = metrics[algo];
          const isCurrent = algo === currentAlgorithm;
          const isWinner = index === 0 && metric !== null;

          return (
            <div
              key={algo}
              role="button"
              tabIndex={0}
              aria-pressed={isCurrent}
              onClick={() => onSelectAlgorithm?.(algo)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  onSelectAlgorithm?.(algo);
                }
              }}
              className={cn(
                "glass-row flex justify-between items-center px-2.5 py-2.5 rounded-xl cursor-pointer select-none",
                isCurrent
                  ? "glass-row-active text-white shadow-sm"
                  : "text-slate-200 hover:text-white"
              )}
            >
              <div className="flex items-center gap-2 flex-1 min-w-0 pr-1.5">
                <span className={cn(
                  "font-mono text-xs w-5 flex-shrink-0 font-semibold",
                  isWinner ? "text-amber-300" : "text-slate-300"
                )}>
                  {metric !== null ? `#${index + 1}` : '-'}
                </span>
                <span className={cn(
                  "text-xs truncate font-medium",
                  isCurrent ? "text-white font-semibold" : "text-slate-200"
                )}>
                  {algo}
                </span>
              </div>

              <div className="flex gap-2.5 items-center flex-shrink-0 font-mono ios-tabular text-xs">
                <span className={cn(
                  "text-right w-10",
                  metric === null
                    ? "text-slate-300"
                    : isCurrent ? "text-amber-300 font-semibold" : "text-slate-300"
                )}>
                  {metric !== null ? metric.swaps : '-'}
                </span>
                <span className={cn(
                  "text-right w-11",
                  metric === null
                    ? "text-slate-300"
                    : isCurrent ? "text-white font-semibold" : "text-slate-300"
                )}>
                  {metric !== null ? metric.ops : '-'}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
});
