import React from 'react';

interface BottomRightLegendProps {
  domain: 'pathfinding' | 'sorting' | 'graphs';
}

export const BottomRightLegend: React.FC<BottomRightLegendProps> = React.memo(({ domain }) => {
  return (
    <div className="flex flex-col gap-2 p-4 border-t border-white/12 bg-transparent flex-shrink-0 select-none">
      <div className="text-[11px] font-semibold tracking-wider uppercase text-slate-300">
        Color Legend
      </div>

      {domain === 'pathfinding' && (
        <div className="grid grid-cols-2 gap-x-3 gap-y-1.5 text-xs font-mono text-slate-200">
          <div className="flex items-center gap-2">
            <div className="w-2.5 h-2.5 bg-emerald-500 border border-emerald-600/70 rounded-sm shadow-sm"></div>
            <span>Start</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-2.5 h-2.5 bg-rose-500 border border-rose-600/70 rounded-sm shadow-sm"></div>
            <span>Target</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-2.5 h-2.5 bg-amber-400 border border-amber-500/80 rounded-sm shadow-sm"></div>
            <span>Path</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-2.5 h-2.5 bg-amber-300 border border-amber-500/80 rounded-sm shadow-sm"></div>
            <span>Evaluating</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-2.5 h-2.5 bg-sky-400/90 border border-sky-500/70 rounded-sm shadow-sm"></div>
            <span>Visited</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-2.5 h-2.5 bg-slate-500 border border-slate-600 rounded-sm shadow-sm"></div>
            <span>Wall</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-2.5 h-2.5 bg-teal-600 border border-teal-700/70 rounded-sm shadow-sm"></div>
            <span>Swamp (5x)</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-2.5 h-2.5 bg-indigo-600 border border-indigo-700/70 rounded-sm shadow-sm"></div>
            <span>Mount (10x)</span>
          </div>
        </div>
      )}

      {domain === 'sorting' && (
        <div className="grid grid-cols-2 gap-x-3 gap-y-1.5 text-xs font-mono text-slate-200">
          <div className="flex items-center gap-2">
            <div className="w-2.5 h-2.5 bg-amber-400 border border-amber-500/80 rounded-sm shadow-sm"></div>
            <span>Comparing</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-2.5 h-2.5 bg-rose-500 border border-rose-600/70 rounded-sm shadow-sm"></div>
            <span>Swapping</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-2.5 h-2.5 bg-emerald-500 border border-emerald-600/70 rounded-sm shadow-sm"></div>
            <span>Sorted</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-2.5 h-2.5 bg-slate-400 border border-slate-500 rounded-sm shadow-sm"></div>
            <span>Default</span>
          </div>
        </div>
      )}

      {domain === 'graphs' && (
        <div className="grid grid-cols-2 gap-x-3 gap-y-1.5 text-xs font-mono text-slate-200">
          <div className="flex items-center gap-2">
            <div className="w-2.5 h-2.5 bg-rose-500 border border-rose-600/70 rounded-full shadow-sm"></div>
            <span>Target Node</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-2.5 h-2.5 bg-amber-400 border border-amber-500/80 rounded-full shadow-sm"></div>
            <span>Active / Found</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-2.5 h-2.5 bg-sky-500 border border-sky-600/70 rounded-full shadow-sm"></div>
            <span>Visited</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3.5 h-1 bg-emerald-600 border border-emerald-700/70 rounded-sm shadow-sm"></div>
            <span>MST / Path</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3.5 h-1 bg-amber-600 border border-amber-700/80 rounded-sm shadow-sm"></div>
            <span>Testing Edge</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-2.5 h-2.5 bg-emerald-500 border border-emerald-600/70 rounded-full shadow-sm"></div>
            <span>Start Node</span>
          </div>
        </div>
      )}
    </div>
  );
});
