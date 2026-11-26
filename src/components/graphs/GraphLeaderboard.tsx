import React from 'react';
import { cn } from '../../utils/cn';
import type { GraphTelemetry } from '../../core/graphs/types';

export interface GraphMetric {
  ops: number;
  weightOrCost: number | string;
}

interface GraphLeaderboardProps {
  mode: 'graph' | 'tree';
  currentAlgorithm: string;
  metrics: Record<string, GraphMetric | null>;
  telemetry?: GraphTelemetry;
  onSelectAlgorithm?: (algo: string) => void;
}

export const GraphLeaderboard: React.FC<GraphLeaderboardProps> = React.memo(({
  mode,
  currentAlgorithm,
  metrics,
  telemetry,
  onSelectAlgorithm
}) => {
  const algoList = mode === 'graph'
    ? ['Kruskal', 'Prim', 'Dijkstra (Graph)']
    : ['Tree BFS', 'Tree DFS', 'BST Search'];

  const sortedAlgorithms = [...algoList].sort((a, b) => {
    const metricA = metrics[a];
    const metricB = metrics[b];
    if (metricA === null && metricB === null) return 0;
    if (metricA === null) return 1;
    if (metricB === null) return -1;
    return metricA.ops - metricB.ops;
  });

  return (
    <div className="flex flex-col gap-4 p-4">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-white/12 pb-2">
        <span className="text-xs font-semibold uppercase tracking-wider text-slate-100">
          Leaderboard
        </span>
        <span className="text-xs font-mono text-slate-300">
          {mode === 'graph' ? 'Graph Network' : 'Binary Tree'}
        </span>
      </div>

      {/* Optimality Guarantee Pill in Leaderboard Area */}
      <div className="px-3 py-1.5 rounded-lg glass-pill text-xs font-mono text-slate-300 flex items-center justify-between">
        <span>Optimality</span>
        <span className={cn(
          "font-semibold",
          (currentAlgorithm.includes('MST') || currentAlgorithm.includes('Dijkstra'))
            ? "text-emerald-300"
            : "text-sky-300"
        )}>
          {currentAlgorithm.includes('MST')
            ? "Optimal MST Guaranteed"
            : currentAlgorithm.includes('Dijkstra')
            ? "Optimal Path Guaranteed"
            : "Complete Traversal Guaranteed"}
        </span>
      </div>

      <div className="flex justify-between items-center text-xs font-medium text-slate-300 px-1">
        <span>Algorithm</span>
        <div className="flex gap-2.5">
          <span className="text-right w-11">{mode === 'graph' ? 'Weight' : 'Cost'}</span>
          <span className="text-right w-11">Steps</span>
        </div>
      </div>

      <div className="flex flex-col gap-1.5">
        {sortedAlgorithms.map((algo, index) => {
          const metric = metrics[algo];
          const isCurrent =
            algo === currentAlgorithm ||
            (algo === 'Kruskal' && currentAlgorithm === "Kruskal's MST") ||
            (algo === 'Prim' && currentAlgorithm === "Prim's MST") ||
            (algo === 'Dijkstra (Graph)' && currentAlgorithm === 'Dijkstra on Graph');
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
                  isCurrent ? "text-white font-bold" : "text-slate-200"
                )} title={algo}>
                  {algo}
                </span>
              </div>

              <div className="flex gap-2.5 items-center flex-shrink-0 font-mono ios-tabular text-xs">
                <span className={cn(
                  "text-right w-11",
                  metric === null
                    ? "text-slate-300"
                    : isCurrent ? "text-amber-300 font-semibold" : "text-slate-300"
                )}>
                  {metric !== null ? metric.weightOrCost : '-'}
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

      {/* Live Data Structure State Telemetry & Topology */}
      <div className="pt-3 border-t border-white/12 flex flex-col gap-2">
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-300">
            Structure State
          </span>
          <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-white/10 text-slate-200 font-medium">
            {telemetry ? 'Live Trace' : 'Topology'}
          </span>
        </div>

        {telemetry ? (
          <div className="flex flex-col gap-2">
            {telemetry.disjointSets && Object.keys(telemetry.disjointSets).length > 0 && (
              <div className="p-2.5 rounded-lg glass-panel text-xs font-mono">
                <span className="text-slate-300 block mb-1 font-medium">Disjoint Sets (Forest):</span>
                <span className="text-slate-100 truncate block font-semibold">
                  {Object.values(telemetry.disjointSets)
                    .map((members) => `{${members.join(',')}}`)
                    .join(' ')}
                </span>
              </div>
            )}

            {telemetry.pq && telemetry.pq.length > 0 && (
              <div className="p-2.5 rounded-lg glass-panel text-xs font-mono">
                <span className="text-slate-300 block mb-1 font-medium">Priority Queue (Min-Heap):</span>
                <span className="text-amber-300 truncate block font-semibold">
                  {telemetry.pq.slice(0, 4).map((p) => `${p.item} (${p.priority})`).join(', ')}
                  {telemetry.pq.length > 4 ? ` +${telemetry.pq.length - 4} more` : ''}
                </span>
              </div>
            )}

            {telemetry.queue && telemetry.queue.length > 0 && (
              <div className="p-2.5 rounded-lg glass-panel text-xs font-mono">
                <span className="text-slate-300 block mb-1 font-medium">FIFO Queue (Frontier):</span>
                <span className="text-slate-100 truncate block font-semibold">
                  {telemetry.queue.slice(-4).join(', ')}
                </span>
              </div>
            )}

            {telemetry.stack && telemetry.stack.length > 0 && (
              <div className="p-2.5 rounded-lg glass-panel text-xs font-mono">
                <span className="text-slate-300 block mb-1 font-medium">Call Stack (Recursion):</span>
                <span className="text-slate-100 truncate block font-semibold">
                  {telemetry.stack.slice(-3).join(' → ')}
                </span>
              </div>
            )}

            {telemetry.visitedOrder && telemetry.visitedOrder.length > 0 && (
              <div className="p-2.5 rounded-lg glass-panel text-xs font-mono">
                <span className="text-slate-300 block mb-1 font-medium">Order Visited:</span>
                <span className="text-slate-100 truncate block font-semibold">
                  {telemetry.visitedOrder.slice(-6).join(' ')}
                </span>
              </div>
            )}

            {(!telemetry.queue || telemetry.queue.length === 0) &&
             (!telemetry.stack || telemetry.stack.length === 0) &&
             (!telemetry.pq || telemetry.pq.length === 0) &&
             (!telemetry.disjointSets || Object.keys(telemetry.disjointSets).length === 0) &&
             (!telemetry.visitedOrder || telemetry.visitedOrder.length === 0) && (
              <div className="p-2.5 rounded-lg glass-panel text-xs font-mono text-slate-300">
                Frontier cleared · Traversal complete
              </div>
            )}
          </div>
        ) : (
          <div className="flex flex-col gap-1.5 p-2.5 rounded-lg glass-panel text-xs font-mono">
            {mode === 'graph' ? (
              <>
                <div className="flex justify-between text-slate-300">
                  <span>Graph Model:</span>
                  <span className="text-slate-100 font-semibold">Undirected</span>
                </div>
                <div className="flex justify-between text-slate-300">
                  <span>Edge Weight:</span>
                  <span className="text-slate-100 font-semibold">Positive [1-10]</span>
                </div>
                <div className="text-[11px] text-slate-300 mt-1">
                  Ready. Click &apos;Run Algorithm&apos; to stream live data structure telemetry.
                </div>
              </>
            ) : (
              <>
                <div className="flex justify-between text-slate-300">
                  <span>Tree Model:</span>
                  <span className="text-slate-100 font-semibold">Binary Search Tree</span>
                </div>
                <div className="flex justify-between text-slate-300">
                  <span>Invariant:</span>
                  <span className="text-slate-100 font-semibold">Left &lt; Root &lt; Right</span>
                </div>
                <div className="text-[11px] text-slate-300 mt-1">
                  Ready. Click &apos;Run Algorithm&apos; to stream live queue/stack state.
                </div>
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
});
