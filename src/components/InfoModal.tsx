import React, { useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Compass, BarChart3, Network } from 'lucide-react';
import { Button } from 'glisse';
import { swiftUISpring } from '../lib/ios-physics';

const MODAL_SPRING = swiftUISpring(0.35, 0.15);

const ICON_CLOSE = <X className="w-4 h-4 text-slate-200" />;
const FOCUSABLE_SELECTOR =
  'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

interface InfoModalProps {
  isOpen: boolean;
  onClose: () => void;
  activeDomain: 'pathfinding' | 'sorting' | 'graphs';
}

export const InfoModal: React.FC<InfoModalProps> = React.memo(({ isOpen, onClose, activeDomain }) => {
  const dialogRef = useRef<HTMLDivElement | null>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);
  const wasOpenRef = useRef(false);

  useEffect(() => {
    if (!isOpen) {
      if (wasOpenRef.current) {
        wasOpenRef.current = false;
        const prev = previousFocusRef.current;
        previousFocusRef.current = null;
        if (prev && prev.isConnected) {
          prev.focus();
        }
      }
      return;
    }

    if (!wasOpenRef.current) {
      previousFocusRef.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
      wasOpenRef.current = true;
    }

    const getFocusables = (): HTMLElement[] => {
      const dialog = dialogRef.current;
      if (!dialog) return [];
      return Array.from(dialog.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)).filter(
        (el) => el.getClientRects().length > 0
      );
    };

    const rafId = window.requestAnimationFrame(() => {
      const focusables = getFocusables();
      if (focusables.length > 0) {
        focusables[0].focus();
      } else {
        dialogRef.current?.focus();
      }
    });

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
        return;
      }

      if (e.key === 'Tab') {
        const dialog = dialogRef.current;
        if (!dialog) return;
        const focusables = getFocusables();
        if (focusables.length === 0) {
          e.preventDefault();
          dialog.focus();
          return;
        }
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        const active = document.activeElement instanceof HTMLElement ? document.activeElement : null;

        if (!active || !dialog.contains(active)) {
          e.preventDefault();
          (e.shiftKey ? last : first).focus();
        } else if (e.shiftKey && (active === first || active === dialog)) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && active === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-3 sm:p-4 bg-black/55">
          {/* Backdrop Click */}
          <div
            className="absolute inset-0"
            onClick={onClose}
          />

          {/* Modal Container */}
          <motion.div
            ref={dialogRef}
            tabIndex={-1}
            role="dialog"
            aria-modal="true"
            aria-labelledby="info-modal-title"
            data-ios-elevated="true"
            initial={{ scale: 0.94, opacity: 0, y: 12 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.94, opacity: 0, y: 12 }}
            transition={MODAL_SPRING}
            className="relative z-10 w-full max-w-xl max-h-[calc(100dvh-1.5rem)] sm:max-h-[calc(100dvh-2rem)] flex flex-col lg-glass ios-glass-panel ios-card-outer border border-white/15 p-4 sm:p-6 shadow-2xl text-slate-200 overflow-hidden focus:outline-none"
          >
            {/* Header */}
            <div className="flex-shrink-0 flex items-center justify-between pb-3 sm:pb-4 ios-hairline-bottom">
              <div className="flex items-center gap-3 min-w-0">
                <div className="p-2 rounded-xl bg-sky-500/15 border border-sky-400/25 text-sky-300 shadow-sm flex-shrink-0">
                  {activeDomain === 'pathfinding' && <Compass className="w-5 h-5" />}
                  {activeDomain === 'sorting' && <BarChart3 className="w-5 h-5" />}
                  {activeDomain === 'graphs' && <Network className="w-5 h-5" />}
                </div>
                <div className="min-w-0">
                  <h2 id="info-modal-title" className="text-base font-semibold text-white truncate">
                    {activeDomain === 'pathfinding' && 'How Pathfinder Works'}
                    {activeDomain === 'sorting' && 'How Sorting Lab Works'}
                    {activeDomain === 'graphs' && 'How Trees & Graphs Work'}
                  </h2>
                  <p className="text-xs text-slate-300">
                    A simple guide to the concepts and controls on this screen
                  </p>
                </div>
              </div>

              <Button
                variant="glass"
                icon={ICON_CLOSE}
                onClick={onClose}
                aria-label="Close Guide"
                className="btn-icon-xs ios-glass-control ios-button rounded-full flex-shrink-0 text-slate-200 hover:text-white"
              />
            </div>

            {/* Content Body in Simple, Human English */}
            <div className="mt-4 space-y-4 text-xs text-slate-200 leading-relaxed font-sans scroll-sheet-content flex-1 min-h-0 pr-1">
              {activeDomain === 'pathfinding' && (
                <>
                  <div className="p-3.5 ios-card-inner bg-white/5 border border-white/12 space-y-1.5 shadow-sm">
                    <span className="font-semibold text-white block text-sm">How Pathfinder Works</span>
                    <p className="text-slate-300">
                      Explore how algorithms navigate weighted 3D terrain to route from Start to Target.
                    </p>
                  </div>

                  <div className="space-y-3">
                    <div>
                      <strong className="text-white font-medium block mb-0.5">Optimal Path Guarantees:</strong>
                      <span>Dijkstra and A* evaluate neighbors methodically and always guarantee the lowest possible total cost. A* optimizes search time by factoring in direct Euclidean distance to the goal.</span>
                    </div>

                    <div>
                      <strong className="text-white font-medium block mb-0.5">Greedy & Heuristic Search:</strong>
                      <span>Greedy Best-First rushes straight toward the target like a magnet. It checks fewer cells, but the resulting path is not guaranteed to have the lowest total cost.</span>
                    </div>

                    <div>
                      <strong className="text-white font-medium block mb-0.5">Weighted Terrain Mechanics:</strong>
                      <span>Normal cells cost 1 step. Swamps cost 5 steps. Mountains cost 10 steps. Watch how optimal algorithms detour around high-cost obstacles when an open route exists nearby.</span>
                    </div>

                    <div>
                      <strong className="text-white font-medium block mb-0.5">Interactive Controls:</strong>
                      <span>Select tools from the left palette to paint obstacles or clear cells. You can click and drag the 3D Start or Target blocks anywhere across the grid.</span>
                    </div>

                    <div className="p-2.5 rounded-xl bg-sky-500/15 border border-sky-400/25 space-y-1 shadow-sm">
                      <span className="text-[11px] font-semibold uppercase tracking-wider text-sky-300 block">Visual Cues:</span>
                      <div className="text-slate-200">
                        • Leaderboard <span className="text-amber-300 font-bold font-mono">#1 Gold</span> highlights the leading algorithm on cost and steps.<br />
                        • The <span className="text-amber-300 font-semibold font-mono">Amber Border</span> in Pseudocode highlights the active instruction executing in real-time.
                      </div>
                    </div>
                  </div>
                </>
              )}

              {activeDomain === 'sorting' && (
                <>
                  <div className="p-3.5 rounded-xl bg-white/5 border border-white/12 space-y-1.5 shadow-sm">
                    <span className="font-semibold text-white block text-sm">How Sorting Lab Works</span>
                    <p className="text-slate-300">
                      Observe how classical sorting algorithms rearrange disordered arrays into sorted order.
                    </p>
                  </div>

                  <div className="space-y-3">
                    <div>
                      <strong className="text-white font-medium block mb-0.5">Divide & Conquer:</strong>
                      <span>QuickSort and MergeSort recursively partition the dataset, achieving an asymptotically optimal O(N log N) comparison bound.</span>
                    </div>

                    <div>
                      <strong className="text-white font-medium block mb-0.5">In-Place Heapification:</strong>
                      <span>HeapSort builds a binary max-heap within the array and systematically extracts maximum elements, requiring zero additional auxiliary memory.</span>
                    </div>

                    <div>
                      <strong className="text-white font-medium block mb-0.5">Non-Comparative Linear Sorting:</strong>
                      <span>RadixSort processes elements digit-by-digit using bucket queues, bypassing the O(N log N) comparative sorting limit.</span>
                    </div>

                    <div>
                      <strong className="text-white font-medium block mb-0.5">Efficiency Comparison:</strong>
                      <span>Compare QuickSort against BubbleSort on 64 items: QuickSort finishes in ~200 operations, whereas BubbleSort requires over 1,500 operations.</span>
                    </div>

                    <div className="p-2.5 rounded-xl bg-sky-500/15 border border-sky-400/25 space-y-1 shadow-sm">
                      <span className="text-[11px] font-semibold uppercase tracking-wider text-sky-300 block">Visual Cues:</span>
                      <div className="text-slate-200">
                        • Leaderboard <span className="text-amber-300 font-bold font-mono">#1 Gold</span> highlights the algorithm with the fewest total operations.<br />
                        • The <span className="text-amber-300 font-semibold font-mono">Amber Border</span> in Pseudocode tracks the active statement executing.
                      </div>
                    </div>
                  </div>
                </>
              )}

              {activeDomain === 'graphs' && (
                <>
                  <div className="p-3.5 rounded-xl bg-white/5 border border-white/12 space-y-1.5 shadow-sm">
                    <span className="font-semibold text-white block text-sm">How Trees & Graphs Work</span>
                    <p className="text-slate-300">
                      Analyze minimum spanning trees, network shortest paths, and hierarchical tree traversals.
                    </p>
                  </div>

                  <div className="space-y-3">
                    <div>
                      <strong className="text-white font-medium block mb-0.5">Minimum Spanning Trees (MST):</strong>
                      <span>Kruskal and Prim connect all vertices using the minimum possible total edge cost without creating redundant cycles.</span>
                    </div>

                    <div>
                      <strong className="text-white font-medium block mb-0.5">Network Shortest Paths:</strong>
                      <span>Dijkstra on Graph relaxes edge weights iteratively to discover the guaranteed shortest route between chosen origin and target vertices.</span>
                    </div>

                    <div>
                      <strong className="text-white font-medium block mb-0.5">Tree Traversal & Search:</strong>
                      <span>Breadth-First Search (BFS) explores tree layers level-by-level using a FIFO Queue. Depth-First Search (DFS) explores complete branches to leaf nodes via a Call Stack.</span>
                    </div>

                    <div>
                      <strong className="text-white font-medium block mb-0.5">Interactive Canvas:</strong>
                      <span>Click and drag any vertex on the canvas with your mouse to rearrange graph and tree topologies in real time.</span>
                    </div>

                    <div className="p-2.5 rounded-xl bg-sky-500/15 border border-sky-400/25 space-y-1 shadow-sm">
                      <span className="text-[11px] font-semibold uppercase tracking-wider text-sky-300 block">Visual Cues:</span>
                      <div className="text-slate-200">
                        • Leaderboard <span className="text-amber-300 font-bold font-mono">#1 Gold</span> highlights the winning algorithm on total steps or MST weight.<br />
                        • The <strong className="text-white">Structure State</strong> telemetry panel streams live data structures (Disjoint Sets, Min-Heap, FIFO Queue, or Call Stack).
                      </div>
                    </div>
                  </div>
                </>
              )}
            </div>

            {/* Footer */}
            <div className="mt-4 pt-3 sm:pt-4 border-t border-white/12 flex justify-end flex-shrink-0">
              <Button
                variant="filled"
                tint="#2563eb"
                onClick={onClose}
                className="btn-compact-sm font-semibold text-white shadow-md"
              >
                Close Guide
              </Button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
});
