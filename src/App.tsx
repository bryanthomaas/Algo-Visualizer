import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Button, SegmentedControl } from 'glisse';
import { Navbar, type ActiveDomain } from './components/Navbar';
import { InfoModal } from './components/InfoModal';
import { BottomRightLegend } from './components/BottomRightLegend';
import { SortingVisualizer } from './components/sorting/SortingVisualizer';
import { GraphVisualizer } from './components/graphs/GraphVisualizer';
import wayglimBg from './assets/wayglim-bg.png';
import { Canvas } from './components/Canvas';
import { CodePanel } from './components/CodePanel';
import { TimelineControl } from './components/TimelineControl';
import { CustomDropdown } from './components/CustomDropdown';
import { ScoreBoard } from './components/ScoreBoard';
import { getWeight } from './core/types';
import type { GridNode, Snapshot, NodeType, Theme } from './core/types';
import { dijkstra } from './core/algorithms/dijkstra';
import { astar } from './core/algorithms/astar';
import { bfs } from './core/algorithms/bfs';
import { dfs } from './core/algorithms/dfs';
import { gbfs } from './core/algorithms/gbfs';
import { bidirectional } from './core/algorithms/bidirectional';
import { jps } from './core/algorithms/jps';
import { swarm } from './core/algorithms/swarm';
import { generateMaze } from './core/algorithms/maze';
import { generateCellularMaze } from './core/algorithms/maze/cellular';
import { generateKruskalMaze } from './core/algorithms/maze/kruskal';
import { generateRecursiveDivisionMaze } from './core/algorithms/maze/recursiveDivision';
import { initAudio, playTone, playSuccessChord } from './utils/audio';
import { getBresenhamLine, type Point } from './utils/bresenham';

const ROWS = 20;
const COLS = 20;

type AlgorithmType = 'Dijkstra' | 'A*' | 'BFS' | 'DFS' | 'GBFS' | 'Bidirectional Dijkstra' | 'Jump Point Search' | 'Swarm';
const ALGORITHMS: AlgorithmType[] = ['Dijkstra', 'A*', 'BFS', 'DFS', 'GBFS', 'Bidirectional Dijkstra', 'Jump Point Search', 'Swarm'];
type AlgoMetrics = Record<AlgorithmType, { ops: number, weight: number } | null>;

type MazeAlgorithmType = 'Recursive Backtracker' | 'Cellular Automata' | 'Kruskal' | 'Recursive Division';
const MAZE_ALGORITHMS: MazeAlgorithmType[] = ['Recursive Backtracker', 'Cellular Automata', 'Kruskal', 'Recursive Division'];

export type BrushType = 'wall' | 'swamp' | 'mountain' | 'eraser';

const createInitialGrid = (start: {row: number, col: number}, end: {row: number, col: number}): GridNode[][] => {
  const grid: GridNode[][] = [];
  for (let r = 0; r < ROWS; r++) {
    const currentRow: GridNode[] = [];
    for (let c = 0; c < COLS; c++) {
      currentRow.push({
        row: r,
        col: c,
        type: (r === start.row && c === start.col) ? 'start' : 
              (r === end.row && c === end.col) ? 'end' : 'unvisited',
        distance: Infinity,
        previousNode: null,
      });
    }
    grid.push(currentRow);
  }
  return grid;
};

const EMPTY_METRICS: AlgoMetrics = {
  'Dijkstra': null, 'A*': null, 'BFS': null, 'DFS': null, 'GBFS': null,
  'Bidirectional Dijkstra': null, 'Jump Point Search': null, 'Swarm': null
};

const THEME: Theme = {
  startColor: '#22c55e',
  endColor: '#ef4444',
  wallColor: '#475569',
  gridColor: '#0f172a',
};

const BRUSH_CONTROL_STYLE = { '--lg-tab-width': '68px' } as React.CSSProperties;
const BRUSH_ITEMS = [
  { value: 'wall', label: 'Wall' },
  { value: 'swamp', label: 'Swamp' },
  { value: 'mountain', label: 'Mount' },
  { value: 'eraser', label: 'Eraser' }
];

interface PathfinderControlsProps {
  currentBrush: BrushType;
  algorithm: AlgorithmType;
  mazeAlgorithm: MazeAlgorithmType;
  isPlaying: boolean;
  hasSnapshots: boolean;
  onChangeBrush: (brush: BrushType) => void;
  onSelectAlgorithm: (algo: AlgorithmType) => void;
  onRun: () => void;
  onEditGrid: () => void;
  onReset: () => void;
  onSelectMazeAlgorithm: (maze: MazeAlgorithmType) => void;
  onGenerateMaze: () => void;
}

const PathfinderControls = React.memo<PathfinderControlsProps>(({
  currentBrush,
  algorithm,
  mazeAlgorithm,
  isPlaying,
  hasSnapshots,
  onChangeBrush,
  onSelectAlgorithm,
  onRun,
  onEditGrid,
  onReset,
  onSelectMazeAlgorithm,
  onGenerateMaze
}) => {
  const handleBrushChange = useCallback((val: string) => {
    if (val && !isPlaying && !hasSnapshots) {
      onChangeBrush(val as BrushType);
    }
  }, [isPlaying, hasSnapshots, onChangeBrush]);

  const handleAlgorithmChange = useCallback((v: string) => {
    onSelectAlgorithm(v as AlgorithmType);
  }, [onSelectAlgorithm]);

  const handleMazeChange = useCallback((v: string) => {
    onSelectMazeAlgorithm(v as MazeAlgorithmType);
  }, [onSelectMazeAlgorithm]);

  return (
    <>
      {/* Paintbrush Palette with Glisse SegmentedControl */}
      <div className="flex flex-col gap-2">
        <label className="text-xs font-semibold uppercase tracking-wider text-slate-300">
          Paintbrush Tool
        </label>
        <div className={isPlaying ? 'cursor-not-allowed w-fit' : 'w-fit'}>
          <SegmentedControl
            className="ios-glass-control"
            style={BRUSH_CONTROL_STYLE}
            items={BRUSH_ITEMS}
            value={currentBrush}
            onValueChange={handleBrushChange}
            aria-disabled={isPlaying || undefined}
            inert={isPlaying}
          />
        </div>
      </div>

      {/* Target Algorithm */}
      <div className="flex flex-col gap-2 pt-3 border-t border-white/12">
        <label className="text-xs font-semibold uppercase tracking-wider text-slate-300">
          Pathfinding Algorithm
        </label>
        <CustomDropdown 
          options={ALGORITHMS}
          value={algorithm}
          onChange={handleAlgorithmChange}
          disabled={isPlaying}
          aria-label="Pathfinding Algorithm"
        />
      </div>

      {/* Execution Buttons */}
      <div className="flex flex-col gap-2 pt-2">
        <div className="flex gap-2">
          <Button 
            variant="filled"
            tint="#2563eb"
            onClick={hasSnapshots ? onEditGrid : onRun}
            className="flex-1 font-semibold text-sm ios-glass-control ios-button"
          >
            {hasSnapshots ? 'Edit Grid' : 'Run Pathfinder'}
          </Button>
          <Button 
            variant="glass"
            onClick={onReset}
            className="font-medium text-sm ios-glass-control ios-button"
          >
            Clear
          </Button>
        </div>

        {/* Maze Generator */}
        {!hasSnapshots && (
          <div className="flex flex-col gap-2 pt-3 border-t border-white/12">
            <label className="text-xs font-semibold uppercase tracking-wider text-slate-300">
              Maze Generator
            </label>
            <CustomDropdown 
              options={MAZE_ALGORITHMS}
              value={mazeAlgorithm}
              onChange={handleMazeChange}
              disabled={isPlaying || hasSnapshots}
              aria-label="Maze Generator"
            />
            <Button 
              variant="glass"
              onClick={onGenerateMaze}
              disabled={hasSnapshots || isPlaying}
              className="w-full btn-compact-xs font-semibold ios-glass-control ios-button"
            >
              Generate Maze
            </Button>
          </div>
        )}
      </div>
    </>
  );
});

export default function App() {
  const [activeDomain, setActiveDomain] = useState<ActiveDomain>('pathfinding');
  const [visitedDomains, setVisitedDomains] = useState<Record<ActiveDomain, boolean>>({
    pathfinding: true,
    sorting: false,
    graphs: false,
  });
  const [isInfoOpen, setIsInfoOpen] = useState<boolean>(false);

  const draggingNode = useRef<'start' | 'end' | null>(null);
  const lastDrawnCell = useRef<Point | null>(null);
  const isPointerDrawing = useRef<boolean>(false);

  const theme = THEME;
  
  const [soundEnabled, setSoundEnabled] = useState(true);
  const soundEnabledRef = useRef(soundEnabled);
  soundEnabledRef.current = soundEnabled;

  const [grid, setGrid] = useState<GridNode[][]>(createInitialGrid({ row: 10, col: 5 }, { row: 10, col: 15 }));
  const [snapshots, setSnapshots] = useState<Snapshot[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [algorithm, setAlgorithm] = useState<AlgorithmType>('Dijkstra');
  const [mazeAlgorithm, setMazeAlgorithm] = useState<MazeAlgorithmType>('Recursive Backtracker');
  const [currentBrush, setCurrentBrush] = useState<BrushType>('wall');
  const [metrics, setMetrics] = useState<AlgoMetrics>(EMPTY_METRICS);
  const [optimalStatus, setOptimalStatus] = useState<{optimal: number, actual: number, isSuboptimal: boolean, noPath: boolean} | null>(null);
  const [playbackSpeed, setPlaybackSpeed] = useState(40);

  const gridRef = useRef(grid);
  gridRef.current = grid;

  const snapshotsRef = useRef(snapshots);
  snapshotsRef.current = snapshots;
  const isPlayingRef = useRef(isPlaying);
  isPlayingRef.current = isPlaying;
  const playbackSpeedRef = useRef(playbackSpeed);
  playbackSpeedRef.current = playbackSpeed;
  const currentIndexRef = useRef(currentIndex);
  currentIndexRef.current = currentIndex;

  const stateRef = useRef({ currentBrush, hasSnapshots: snapshots.length > 0 });
  stateRef.current = { currentBrush, hasSnapshots: snapshots.length > 0 };

  // Smooth 60fps RequestAnimationFrame playback loop with sub-millisecond pacing
  useEffect(() => {
    if (!isPlaying) return;

    let animId: number;
    let lastTime = performance.now();
    let accumulated = 0;

    const tick = (now: number) => {
      if (!isPlayingRef.current) return;
      const dt = Math.min(now - lastTime, 100);
      lastTime = now;
      accumulated += dt;

      const speedDelay = Math.max(5, playbackSpeedRef.current);
      if (accumulated >= speedDelay) {
        const steps = Math.min(
          Math.floor(accumulated / speedDelay),
          10
        );
        accumulated %= speedDelay;

        const snaps = snapshotsRef.current;
        if (snaps.length > 0) {
          const prev = currentIndexRef.current;
          const nextIndex = Math.min(snaps.length - 1, prev + steps);
          currentIndexRef.current = nextIndex;
          setCurrentIndex(nextIndex);

          const progress = nextIndex / snaps.length;
          const nextSnap = snaps[nextIndex];
          if (soundEnabledRef.current && nextSnap && nextSnap.activeNodes.length > 0) {
            const activeNode = nextSnap.grid[nextSnap.activeNodes[0].row]?.[nextSnap.activeNodes[0].col];
            if (activeNode && activeNode.type !== 'path' && activeNode.type !== 'end') {
              playTone(progress);
            }
          }

          if (nextIndex >= snaps.length - 1) {
            setIsPlaying(false);
            if (soundEnabledRef.current) playSuccessChord();
          }
        }
      }

      if (isPlayingRef.current) {
        animId = requestAnimationFrame(tick);
      }
    };

    animId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(animId);
  }, [isPlaying]);

  const benchmarkRunIdRef = useRef(0);
  const benchmarkTimersRef = useRef<number[]>([]);

  const clearPendingBenchmarks = useCallback(() => {
    benchmarkRunIdRef.current += 1;
    for (const tid of benchmarkTimersRef.current) {
      window.clearTimeout(tid);
    }
    benchmarkTimersRef.current = [];
  }, []);

  useEffect(() => clearPendingBenchmarks, [clearPendingBenchmarks]);

  const executeAlgorithm = (algo: AlgorithmType) => {
    if (soundEnabledRef.current) initAudio();
    clearPendingBenchmarks();
    const runId = benchmarkRunIdRef.current;

    let startNode = grid[10][5];
    let endNode = grid[10][15];
    for (const row of grid) {
      for (const node of row) {
        if (node.type === 'start') startNode = node;
        if (node.type === 'end') endNode = node;
      }
    }
    
    const cleanGrid = grid.map(row => row.map(n => ({
      ...n,
      distance: Infinity,
      distanceF: Infinity,
      distanceB: Infinity,
      previousNode: null,
      previousNodeF: null,
      previousNodeB: null,
      isEvaluating: false,
      isVisited: false,
      isPath: false
    })));

    const getScore = (snaps: Snapshot[]) => {
      const lastSnap = snaps[snaps.length - 1];
      if (!lastSnap) return null;
      if (lastSnap.description?.includes("Backtrack") || lastSnap.description?.includes("Target reached")) {
        let weight = 0;
        lastSnap.grid.forEach((row, r) => row.forEach((node, c) => {
          if ((node.isPath || node.type === 'end') && node.type !== 'start') weight += getWeight(cleanGrid[r][c].type);
        }));
        return { ops: snaps.length, weight };
      }
      return null;
    };

    const runAlgo = (targetAlgo: AlgorithmType): Snapshot[] => {
      switch (targetAlgo) {
        case 'A*': return astar({ grid: cleanGrid, startNode, endNode });
        case 'BFS': return bfs({ grid: cleanGrid, startNode, endNode });
        case 'DFS': return dfs({ grid: cleanGrid, startNode, endNode });
        case 'GBFS': return gbfs({ grid: cleanGrid, startNode, endNode });
        case 'Bidirectional Dijkstra': return bidirectional({ grid: cleanGrid, startNode, endNode });
        case 'Jump Point Search': return jps({ grid: cleanGrid, startNode, endNode });
        case 'Swarm': return swarm({ grid: cleanGrid, startNode, endNode });
        case 'Dijkstra':
        default: return dijkstra({ grid: cleanGrid, startNode, endNode });
      }
    };

    const resultSnapshots = runAlgo(algo);

    setSnapshots(resultSnapshots);
    currentIndexRef.current = 0;
    setCurrentIndex(0);
    setIsPlaying(true);

    // Score active algorithm immediately
    const actualScore = getScore(resultSnapshots);
    setMetrics(prev => ({
      ...prev,
      [algo]: actualScore
    }));

    // Chunked async benchmark execution: yields between algorithms to guarantee <50ms tasks and zero >100ms stalls
    const scheduleSlice = (fn: () => void, delayMs = 0) => {
      const tid = window.setTimeout(() => {
        if (benchmarkRunIdRef.current !== runId) return;
        fn();
      }, delayMs);
      benchmarkTimersRef.current.push(tid);
    };

    const queueRemaining = (remaining: AlgorithmType[], idx: number, batch: Partial<AlgoMetrics>) => {
      if (benchmarkRunIdRef.current !== runId) return;
      if (idx >= remaining.length) {
        setMetrics(prev => ({
          ...prev,
          ...batch
        }));
        return;
      }
      const currentAlgo = remaining[idx];
      const snaps = runAlgo(currentAlgo);
      batch[currentAlgo] = getScore(snaps);
      scheduleSlice(() => queueRemaining(remaining, idx + 1, batch), 20);
    };

    const startBenchmarks = () => {
      if (benchmarkRunIdRef.current !== runId) return;
      const dijkstraSnaps = algo === 'Dijkstra' ? resultSnapshots : runAlgo('Dijkstra');
      const optimalScoreObj = getScore(dijkstraSnaps);
      const actualCost = actualScore ? actualScore.weight : Infinity;
      const optimalCost = optimalScoreObj ? optimalScoreObj.weight : Infinity;

      if (actualCost === Infinity || optimalCost === Infinity) {
        setOptimalStatus({ optimal: 0, actual: 0, isSuboptimal: false, noPath: true });
      } else {
        setOptimalStatus({ optimal: optimalCost, actual: actualCost, isSuboptimal: actualCost > optimalCost, noPath: false });
      }

      const remainingAlgos: AlgorithmType[] = (
        ['A*', 'BFS', 'DFS', 'GBFS', 'Bidirectional Dijkstra', 'Jump Point Search', 'Swarm'] as AlgorithmType[]
      ).filter(a => a !== algo);

      const batchMetrics: Partial<AlgoMetrics> = {
        'Dijkstra': algo === 'Dijkstra' ? actualScore : optimalScoreObj
      };

      scheduleSlice(() => queueRemaining(remainingAlgos, 0, batchMetrics), 20);
    };

    scheduleSlice(startBenchmarks, 120);
  };

  const executeAlgorithmRef = useRef(executeAlgorithm);
  executeAlgorithmRef.current = executeAlgorithm;

  const algorithmRef = useRef(algorithm);
  algorithmRef.current = algorithm;
  const mazeAlgorithmRef = useRef(mazeAlgorithm);
  mazeAlgorithmRef.current = mazeAlgorithm;

  const handleRun = useCallback(() => {
    executeAlgorithmRef.current(algorithmRef.current);
  }, []);

  const handleEditGrid = useCallback(() => {
    clearPendingBenchmarks();
    setSnapshots([]);
    setIsPlaying(false);
    currentIndexRef.current = 0;
    setCurrentIndex(0);
  }, [clearPendingBenchmarks]);

  const handleSelectAlgorithm = useCallback((newAlgo: AlgorithmType) => {
    setAlgorithm(newAlgo);
    if (snapshotsRef.current.length > 0) {
      executeAlgorithmRef.current(newAlgo);
    }
  }, []);

  const handleTogglePlayPause = useCallback(() => {
    setIsPlaying(prev => !prev);
  }, []);

  const handleReset = useCallback(() => {
    clearPendingBenchmarks();
    setIsPlaying(false);
    setSnapshots([]);
    currentIndexRef.current = 0;
    setCurrentIndex(0);
    setMetrics(EMPTY_METRICS);
    setOptimalStatus(null);
    setGrid(createInitialGrid({ row: 10, col: 5 }, { row: 10, col: 15 }));
  }, [clearPendingBenchmarks]);

  const handleGenerateMaze = useCallback(() => {
    if (isPlayingRef.current) return;
    const currGrid = gridRef.current;
    let startPos = { row: 10, col: 5 };
    let endPos = { row: 10, col: 15 };
    for (const row of currGrid) {
      for (const node of row) {
        if (node.type === 'start') startPos = { row: node.row, col: node.col };
        if (node.type === 'end') endPos = { row: node.row, col: node.col };
      }
    }
    
    let newGrid = currGrid;
    switch (mazeAlgorithmRef.current) {
      case 'Recursive Backtracker': newGrid = generateMaze(currGrid, startPos, endPos); break;
      case 'Cellular Automata': newGrid = generateCellularMaze(currGrid, startPos, endPos); break;
      case 'Kruskal': newGrid = generateKruskalMaze(currGrid, startPos, endPos); break;
      case 'Recursive Division': newGrid = generateRecursiveDivisionMaze(currGrid, startPos, endPos); break;
    }
    setGrid(newGrid);
    setSnapshots([]);
    currentIndexRef.current = 0;
    setCurrentIndex(0);
  }, []);

  const handleScrub = useCallback((index: number) => {
    setIsPlaying(false);
    currentIndexRef.current = index;
    setCurrentIndex(index);
  }, []);

  const handleToggleInfo = useCallback(() => setIsInfoOpen(prev => !prev), []);
  const handleCloseInfo = useCallback(() => setIsInfoOpen(false), []);
  const handleToggleSound = useCallback(() => setSoundEnabled(prev => !prev), []);

  const handleSelectDomain = useCallback((domain: ActiveDomain) => {
    setIsPlaying(false);
    setActiveDomain(domain);
    setVisitedDomains((prev) => (prev[domain] ? prev : { ...prev, [domain]: true }));
  }, []);

  const handlePointerUp = useCallback(() => {
    isPointerDrawing.current = false;
    draggingNode.current = null;
    lastDrawnCell.current = null;
  }, []);

  useEffect(() => {
    window.addEventListener('pointerup', handlePointerUp);
    window.addEventListener('pointercancel', handlePointerUp);
    return () => {
      window.removeEventListener('pointerup', handlePointerUp);
      window.removeEventListener('pointercancel', handlePointerUp);
    };
  }, [handlePointerUp]);

  const applyBrushInterpolated = (from: Point, to: Point) => {
    if (stateRef.current.hasSnapshots) return;
    const points = getBresenhamLine(from, to);

    setGrid(prevGrid => {
      let modified = false;
      const newGrid = [...prevGrid];
      const clonedRows = new Set<number>();
      const brush = stateRef.current.currentBrush;

      let targetType: NodeType = 'unvisited';
      if (brush === 'wall') targetType = 'wall';
      else if (brush === 'swamp') targetType = 'swamp';
      else if (brush === 'mountain') targetType = 'mountain';

      for (const pt of points) {
        if (pt.row >= 0 && pt.row < ROWS && pt.col >= 0 && pt.col < COLS) {
          const node = newGrid[pt.row][pt.col];
          if (node.type !== 'start' && node.type !== 'end' && node.type !== targetType) {
            if (!clonedRows.has(pt.row)) {
              newGrid[pt.row] = [...newGrid[pt.row]];
              clonedRows.add(pt.row);
            }
            newGrid[pt.row][pt.col] = { ...node, type: targetType };
            modified = true;
          }
        }
      }

      return modified ? newGrid : prevGrid;
    });
  };

  const moveNode = (row: number, col: number, type: 'start' | 'end') => {
    setGrid(prevGrid => {
      const newGrid = [...prevGrid];
      if (newGrid[row][col].type === 'start' || newGrid[row][col].type === 'end') return prevGrid;

      let foundRow = -1;
      let foundCol = -1;
      for (let r = 0; r < ROWS; r++) {
        for (let c = 0; c < COLS; c++) {
          if (newGrid[r][c].type === type) {
            foundRow = r;
            foundCol = c;
            break;
          }
        }
        if (foundRow !== -1) break;
      }

      if (foundRow !== -1) {
        newGrid[foundRow] = [...newGrid[foundRow]];
        newGrid[foundRow][foundCol] = { ...newGrid[foundRow][foundCol], type: 'unvisited' };
      }

      newGrid[row] = [...newGrid[row]];
      newGrid[row][col] = { ...newGrid[row][col], type: type };
      return newGrid;
    });
  };

  const handlePointerDown = useCallback((row: number, col: number) => {
    if (stateRef.current.hasSnapshots) return;
    const node = gridRef.current[row][col];
    draggingNode.current = null;
    isPointerDrawing.current = true;

    if (node.type === 'start') {
      draggingNode.current = 'start';
      lastDrawnCell.current = { row, col };
      return;
    }
    if (node.type === 'end') {
      draggingNode.current = 'end';
      lastDrawnCell.current = { row, col };
      return;
    }

    lastDrawnCell.current = { row, col };
    applyBrushInterpolated({ row, col }, { row, col });
  }, []);

  const handlePointerMove = useCallback((row: number, col: number) => {
    if (stateRef.current.hasSnapshots) return;
    if (!isPointerDrawing.current && !draggingNode.current) return;

    if (lastDrawnCell.current && lastDrawnCell.current.row === row && lastDrawnCell.current.col === col) {
      return;
    }

    if (draggingNode.current) {
      lastDrawnCell.current = { row, col };
      moveNode(row, col, draggingNode.current);
      return;
    }

    if (lastDrawnCell.current) {
      applyBrushInterpolated(lastDrawnCell.current, { row, col });
      lastDrawnCell.current = { row, col };
    } else {
      lastDrawnCell.current = { row, col };
      applyBrushInterpolated({ row, col }, { row, col });
    }
  }, []);

  const currentSnapshot = snapshots[currentIndex];
  const displayGrid = currentSnapshot ? currentSnapshot.grid : grid;

  return (
    <div className="app-shell min-h-dvh lg:h-screen w-full overflow-x-hidden lg:overflow-hidden flex flex-col gap-2.5 sm:gap-3 p-2.5 sm:p-3 relative isolate text-slate-100">
      {/* Static 1920x1080 Wayglim backdrop image (zero WebGL2 runtime overhead) */}
      <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden bg-black">
        <img
          src={wayglimBg}
          alt=""
          aria-hidden="true"
          decoding="async"
          className="w-full h-full object-cover select-none"
        />
      </div>

      {/* Top Navbar */}
      <Navbar
        activeDomain={activeDomain}
        onSelectDomain={handleSelectDomain}
        onToggleInfo={handleToggleInfo}
        isInfoOpen={isInfoOpen}
        soundEnabled={soundEnabled}
        onToggleSound={handleToggleSound}
      />

      {/* Info Guide Popout Modal */}
      <InfoModal
        isOpen={isInfoOpen}
        onClose={handleCloseInfo}
        activeDomain={activeDomain}
      />

      {/* Lazy-mounted persistent domain views (hidden when inactive to prevent unmount/remount stalls) */}
      {visitedDomains.sorting && (
        <div
          aria-hidden={activeDomain !== 'sorting'}
          className={activeDomain === 'sorting' ? "flex-1 flex flex-col min-h-0 lg:h-full lg:overflow-hidden relative z-10" : "hidden"}
        >
          <SortingVisualizer
            isActive={activeDomain === 'sorting'}
            soundEnabled={soundEnabled}
          />
        </div>
      )}

      {visitedDomains.graphs && (
        <div
          aria-hidden={activeDomain !== 'graphs'}
          className={activeDomain === 'graphs' ? "flex-1 flex flex-col min-h-0 lg:h-full lg:overflow-hidden relative z-10" : "hidden"}
        >
          <GraphVisualizer
            isActive={activeDomain === 'graphs'}
            soundEnabled={soundEnabled}
          />
        </div>
      )}

      <div
        aria-hidden={activeDomain !== 'pathfinding'}
        className={activeDomain === 'pathfinding' ? "flex-1 flex flex-col lg:flex-row gap-2.5 sm:gap-3 min-h-0 lg:overflow-hidden relative z-10" : "hidden"}
      >
        {/* Left Sidebar: Floating Liquid Glass Inspector */}
        <aside aria-label="Pathfinder controls" className="lg-glass rounded-[24px] overflow-hidden order-2 lg:order-1 w-full lg:w-80 xl:w-[344px] lg:h-full flex flex-col z-20 flex-shrink-0">
          <div className="flex-1 lg:overflow-y-auto p-4 flex flex-col gap-4">
          <PathfinderControls
            currentBrush={currentBrush}
            algorithm={algorithm}
            mazeAlgorithm={mazeAlgorithm}
            isPlaying={isPlaying}
            hasSnapshots={snapshots.length > 0}
            onChangeBrush={setCurrentBrush}
            onSelectAlgorithm={handleSelectAlgorithm}
            onRun={handleRun}
            onEditGrid={handleEditGrid}
            onReset={handleReset}
            onSelectMazeAlgorithm={setMazeAlgorithm}
            onGenerateMaze={handleGenerateMaze}
          />

          {/* Pseudocode Panel - Always visible */}
          <CodePanel 
            algorithm={algorithm} 
            currentLine={currentSnapshot?.currentLine || 1} 
          />
          </div>
        </aside>

        {/* Center Arena */}
        <main className="order-1 lg:order-2 h-[340px] sm:h-[420px] lg:h-full lg:flex-1 flex flex-col relative overflow-hidden">
          <div className="flex-1 w-full h-full flex items-center justify-center p-2 sm:p-4">
            <Canvas 
              grid={displayGrid}
              theme={theme}
              isPlaying={isPlaying}
              onNodePointerDown={handlePointerDown}
              onNodePointerMove={handlePointerMove}
            />
          </div>
        </main>

        {/* Right Sidebar: Floating Liquid Glass Leaderboard & Legend */}
        <aside aria-label="Pathfinder leaderboard" className="lg-glass rounded-[24px] overflow-hidden order-3 w-full lg:w-80 xl:w-[344px] lg:h-full flex flex-col justify-between z-20 flex-shrink-0">
          <div className="flex-1 lg:overflow-y-auto">
            <ScoreBoard 
              metrics={metrics} 
              currentAlgorithm={algorithm}
              optimalStatus={optimalStatus}
              onSelectAlgorithm={handleSelectAlgorithm}
            />
          </div>
          <BottomRightLegend domain="pathfinding" />
        </aside>
      </div>

      {/* Bottom Playback HUD Bar (kept mounted to prevent flex relayout spikes on Run Pathfinder) */}
      {activeDomain === 'pathfinding' && (
        <TimelineControl 
          currentIndex={currentIndex}
          totalSnapshots={snapshots.length}
          isPlaying={isPlaying}
          onPlayPause={handleTogglePlayPause}
          onScrub={handleScrub}
          onReset={handleReset}
          description={currentSnapshot?.description || ""}
          speed={playbackSpeed}
          onSpeedChange={setPlaybackSpeed}
        />
      )}
    </div>
  );
}
