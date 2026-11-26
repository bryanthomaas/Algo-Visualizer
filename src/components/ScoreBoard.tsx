import React from 'react';
import { cn } from '../utils/cn';

type AlgorithmType = 'Dijkstra' | 'A*' | 'BFS' | 'DFS' | 'GBFS' | 'Bidirectional Dijkstra' | 'Jump Point Search' | 'Swarm';

interface ScoreBoardProps {
  metrics: Record<AlgorithmType, { ops: number, weight: number } | null>;
  currentAlgorithm: AlgorithmType;
  optimalStatus?: { optimal: number; actual: number; isSuboptimal: boolean; noPath: boolean } | null;
  onSelectAlgorithm?: (algo: AlgorithmType) => void;
}

export const ScoreBoard: React.FC<ScoreBoardProps> = React.memo(({ 
  metrics, 
  currentAlgorithm, 
  optimalStatus,
  onSelectAlgorithm 
}) => {
  const algorithms: AlgorithmType[] = ['A*', 'GBFS', 'BFS', 'Dijkstra', 'DFS', 'Bidirectional Dijkstra', 'Jump Point Search', 'Swarm'];

  const sortedAlgorithms = [...algorithms].sort((a, b) => {
    const scoreA = metrics[a];
    const scoreB = metrics[b];
    if (scoreA === null && scoreB === null) return 0;
    if (scoreA === null) return 1;
    if (scoreB === null) return -1;
    
    if (scoreA.weight !== scoreB.weight) {
      return scoreA.weight - scoreB.weight;
    }
    return scoreA.ops - scoreB.ops;
  });

  const isGuaranteedAlgo = currentAlgorithm === 'Dijkstra' || currentAlgorithm === 'A*' || currentAlgorithm === 'Bidirectional Dijkstra';

  return (
    <div className="flex flex-col gap-3 p-4 lg:p-3 xl:p-4">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-white/12 pb-2">
        <span className="text-xs font-semibold uppercase tracking-wider text-slate-100">
          Leaderboard
        </span>
        <span className="text-xs font-mono text-slate-300">
          Grid 20×20
        </span>
      </div>

      {/* Optimality Guarantee Pill in Leaderboard Area */}
      {optimalStatus ? (
        optimalStatus.noPath ? (
          <div className="px-3 py-1.5 rounded-xl border border-amber-400/35 bg-amber-500/15 text-amber-200 text-xs font-mono font-medium flex items-center justify-between shadow-sm">
            <span>Path Status</span>
            <span className="text-amber-300 font-semibold">No Path Found</span>
          </div>
        ) : optimalStatus.isSuboptimal ? (
          <div className="px-3 py-1.5 rounded-xl border border-rose-400/35 bg-rose-500/15 text-rose-200 text-xs font-mono font-medium flex items-center justify-between shadow-sm">
            <span>Optimality</span>
            <span className="text-rose-300 font-semibold">Suboptimal ({optimalStatus.actual} vs {optimalStatus.optimal})</span>
          </div>
        ) : (
          <div className="px-3 py-1.5 rounded-xl border border-emerald-400/35 bg-emerald-500/15 text-emerald-200 text-xs font-mono font-medium flex items-center justify-between shadow-sm">
            <span>Optimality</span>
            <span className="text-emerald-300 font-semibold">Optimal Path Guaranteed</span>
          </div>
        )
      ) : (
        <div className="px-3 py-1.5 rounded-xl glass-panel text-xs font-mono text-slate-300 flex items-center justify-between shadow-sm">
          <span>Optimality</span>
          <span className={cn(
            "font-semibold",
            isGuaranteedAlgo ? "text-emerald-300" : currentAlgorithm === 'BFS' ? "text-sky-300" : "text-amber-300"
          )}>
            {isGuaranteedAlgo ? "Optimal Guaranteed" : currentAlgorithm === 'BFS' ? "Shortest Unweighted" : "Heuristic Search"}
          </span>
        </div>
      )}

      <div className="flex justify-between items-center text-xs font-medium text-slate-300 px-1">
        <span>Algorithm</span>
        <div className="flex gap-2.5 lg:gap-1.5 xl:gap-2.5">
          <span className="text-right w-10 lg:w-8 xl:w-10">Cost</span>
          <span className="text-right w-11 lg:w-10 xl:w-11">Steps</span>
        </div>
      </div>

      <div className="flex flex-col gap-1.5 overflow-y-auto">
        {sortedAlgorithms.map((algo, index) => {
          const score = metrics[algo];
          const isCurrent = algo === currentAlgorithm;
          const isWinner = index === 0 && score !== null;
          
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
                "glass-row flex justify-between items-center px-2.5 lg:px-2 xl:px-2.5 py-2.5 rounded-xl cursor-pointer select-none",
                isCurrent 
                  ? "glass-row-active text-white shadow-sm" 
                  : "text-slate-200 hover:text-white"
              )}
            >
              <div className="flex items-center gap-2 lg:gap-1.5 xl:gap-2 flex-1 min-w-0 pr-1.5 lg:pr-1 xl:pr-1.5">
                <span className={cn(
                  "font-mono text-xs w-5 lg:w-4 xl:w-5 flex-shrink-0 font-semibold",
                  isWinner ? "text-amber-300" : "text-slate-300"
                )}>
                  {score !== null ? `#${index + 1}` : '-'}
                </span>
                <span className={cn(
                  "text-xs truncate font-medium",
                  isCurrent ? "text-white font-semibold" : "text-slate-200"
                )} title={algo}>
                  {algo}
                </span>
              </div>
              <div className="flex gap-2.5 lg:gap-1.5 xl:gap-2.5 items-center flex-shrink-0 font-mono ios-tabular text-xs">
                <span className={cn(
                  "text-right w-10 lg:w-8 xl:w-10",
                  score === null
                    ? "text-slate-300"
                    : isCurrent ? "text-amber-300 font-semibold" : "text-slate-300"
                )}>
                  {score !== null ? score.weight : '-'}
                </span>
                <span className={cn(
                  "text-right w-11 lg:w-10 xl:w-11",
                  score === null
                    ? "text-slate-300"
                    : isCurrent ? "text-white font-semibold" : "text-slate-300"
                )}>
                  {score !== null ? score.ops : '-'}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
});
