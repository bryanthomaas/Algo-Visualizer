import React, { useCallback, useEffect, useRef, useState } from 'react';
import type { GridNode, Theme } from '../core/types';
import { cn } from '../utils/cn';

interface CanvasProps {
  grid: GridNode[][];
  theme: Theme;
  isPlaying?: boolean;
  onNodePointerDown: (row: number, col: number) => void;
  onNodePointerMove: (row: number, col: number) => void;
}

interface MemoizedNodeProps {
  node: GridNode;
}

const MemoizedNode = React.memo(({ node }: MemoizedNodeProps) => {
  const getNodeColor = () => {
    // Start and End nodes must remain strictly Emerald and Rose throughout entire lifecycle
    if (node.type === 'start') {
      return 'bg-emerald-500 border-2 border-emerald-300 ring-2 ring-emerald-400/40 shadow-lg';
    }
    if (node.type === 'end') {
      return 'bg-rose-500 border-2 border-rose-300 ring-2 ring-rose-400/40 shadow-lg';
    }
    if (node.isPath) {
      return 'bg-amber-400 border border-amber-300 shadow-[0_0_12px_rgba(251,191,36,0.6)]';
    }
    if (node.isEvaluating) {
      return 'bg-amber-300 border border-amber-200 shadow-[0_0_15px_rgba(252,211,77,0.8)]';
    }
    if (node.isVisited) {
      if (node.type === 'swamp') return 'bg-teal-500/80 border border-teal-300/80';
      if (node.type === 'mountain') return 'bg-indigo-500/80 border border-indigo-300/80';
      return 'bg-sky-400/80 border border-sky-300/90 shadow-[0_0_8px_rgba(56,189,248,0.3)]';
    }
    if (node.type === 'wall') {
      return 'bg-slate-400 border border-slate-300/80 shadow-sm';
    }
    if (node.type === 'swamp') {
      return 'bg-teal-600 border border-teal-400 text-white';
    }
    if (node.type === 'mountain') {
      return 'bg-indigo-600 border border-indigo-400 text-white';
    }
    // Default unvisited dark slate cell
    return 'bg-slate-800 border border-slate-700 hover:bg-slate-700 text-slate-200';
  };

  let elevationClass = '';
  if (node.isPath || node.type === 'start' || node.type === 'end' || node.type === 'wall') {
    elevationClass = 'elevated-high';
  } else if (node.isEvaluating || node.type === 'mountain') {
    elevationClass = 'elevated-mid';
  } else if (node.isVisited || node.type === 'swamp') {
    elevationClass = 'elevated-low';
  }

  // Render 2.5D CSS cube faces for all solid structures (Start, End, Path, Walls, Mountains, Swamps, Evaluating)
  const hasCubeFaces = Boolean(elevationClass) && (node.type !== 'unvisited' || node.isPath || node.isEvaluating);

  return (
    <div
      data-row={node.row}
      data-col={node.col}
      style={hasCubeFaces ? { zIndex: 20 + node.row - node.col } : undefined}
      className={cn(
        "isometric-node w-10 h-10 cursor-pointer relative flex items-center justify-center select-none touch-none",
        elevationClass,
        hasCubeFaces && "has-cube",
        getNodeColor()
      )}
    >
      {node.type === 'start' && (
        <span className="relative z-10 text-white font-mono text-xs font-bold drop-shadow-[0_1px_2px_rgba(0,0,0,0.8)] pointer-events-none">
          S
        </span>
      )}
      {node.type === 'end' && (
        <span className="relative z-10 text-white font-mono text-xs font-bold drop-shadow-[0_1px_2px_rgba(0,0,0,0.8)] pointer-events-none">
          E
        </span>
      )}
    </div>
  );
}, (prevProps, nextProps) => {
  return (
    prevProps.node === nextProps.node ||
    (prevProps.node.type === nextProps.node.type &&
      Boolean(prevProps.node.isEvaluating) === Boolean(nextProps.node.isEvaluating) &&
      Boolean(prevProps.node.isVisited) === Boolean(nextProps.node.isVisited) &&
      Boolean(prevProps.node.isPath) === Boolean(nextProps.node.isPath))
  );
});

interface MemoizedRowProps {
  row: GridNode[];
}

const MemoizedRow = React.memo<MemoizedRowProps>(({ row }) => {
  return (
    <>
      {row.map((node) => (
        <MemoizedNode 
          key={`${node.row}-${node.col}`}
          node={node}
        />
      ))}
    </>
  );
}, (prevProps, nextProps) => prevProps.row === nextProps.row);

export const Canvas: React.FC<CanvasProps> = React.memo(({ 
  grid, 
  isPlaying = false,
  onNodePointerDown, 
  onNodePointerMove
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [gridScale, setGridScale] = useState(0.5);

  useEffect(() => {
    const el = containerRef.current;
    if (!el || typeof ResizeObserver === 'undefined') return;

    const updateScale = () => {
      const rect = el.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      // 20x20 grid rotated 45deg projects to ~1464x1032 at scale(1)
      const nextScale = Math.min(0.50, Math.max(0.22, Math.min((rect.width - 16) / 1464, (rect.height - 16) / 1032)));
      setGridScale((prev) => (Math.abs(prev - nextScale) > 0.008 ? Number(nextScale.toFixed(3)) : prev));
    };

    updateScale();
    const ro = new ResizeObserver(updateScale);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const handleContainerPointerDown = useCallback((e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    const rawTarget = e.target as Element | null;
    const cell = rawTarget?.closest<HTMLElement>('[data-row][data-col]');
    if (!cell) return;
    e.preventDefault();
    if (rawTarget && 'hasPointerCapture' in rawTarget && (rawTarget as HTMLElement).hasPointerCapture?.(e.pointerId)) {
      (rawTarget as HTMLElement).releasePointerCapture(e.pointerId);
    }
    if (cell.hasPointerCapture?.(e.pointerId)) {
      cell.releasePointerCapture(e.pointerId);
    }
    if (e.currentTarget.hasPointerCapture?.(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    const row = Number(cell.dataset.row);
    const col = Number(cell.dataset.col);
    if (!Number.isNaN(row) && !Number.isNaN(col)) {
      onNodePointerDown(row, col);
    }
  }, [onNodePointerDown]);

  const handleContainerPointerMove = useCallback((e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === 'mouse' && e.buttons === 0) return;
    const target =
      e.pointerType === 'mouse'
        ? (e.target as Element | null)
        : document.elementFromPoint(e.clientX, e.clientY);
    const cell = target?.closest<HTMLElement>('[data-row][data-col]');
    if (!cell) return;
    const row = Number(cell.dataset.row);
    const col = Number(cell.dataset.col);
    if (!Number.isNaN(row) && !Number.isNaN(col)) {
      onNodePointerMove(row, col);
    }
  }, [onNodePointerMove]);

  return (
    <div
      ref={containerRef}
      onPointerDown={handleContainerPointerDown}
      onPointerMove={handleContainerPointerMove}
      className={cn("perspective-container w-full h-full flex items-center justify-center relative overflow-hidden", isPlaying && "is-playing")}
    >
      <div 
        className="isometric-grid grid gap-[3px] touch-none"
        style={{
          gridTemplateColumns: `repeat(${grid[0]?.length || 0}, minmax(0, 1fr))`,
          '--grid-scale': String(gridScale),
        } as React.CSSProperties}
      >
        {grid.map((row, rowIndex) => (
          <MemoizedRow
            key={rowIndex}
            row={row}
          />
        ))}
      </div>
    </div>
  );
});
