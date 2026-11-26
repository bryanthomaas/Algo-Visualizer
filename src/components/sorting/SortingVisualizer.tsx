import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Shuffle, RotateCcw, Play, Pause } from 'lucide-react';
import { Button, Slider, SegmentedControl } from 'glisse';
import { quicksort } from '../../core/sorting/quicksort';
import { mergesort } from '../../core/sorting/mergesort';
import { heapsort } from '../../core/sorting/heapsort';
import { radixsort } from '../../core/sorting/radixsort';
import { bubblesort } from '../../core/sorting/bubblesort';
import type { SortingSnapshot, SortingAlgorithmType } from '../../core/sorting/types';
import { TimelineControl } from '../TimelineControl';
import { CustomDropdown } from '../CustomDropdown';
import { SortingLeaderboard, type SortingMetric } from './SortingLeaderboard';
import { BottomRightLegend } from '../BottomRightLegend';
import { CodePanel } from '../CodePanel';
import { initAudio, playTone, playSuccessChord } from '../../utils/audio';
import { cn } from '../../utils/cn';

const SORT_ALGORITHMS: SortingAlgorithmType[] = ['QuickSort', 'MergeSort', 'HeapSort', 'RadixSort', 'BubbleSort'];

type DistributionType = 'Random' | 'Nearly Sorted' | 'Reversed' | 'Few Unique';

const DIST_STYLE = { '--lg-tab-width': '68px' } as React.CSSProperties;
const DIST_ITEMS = [
  { value: 'Random', label: 'Rand' },
  { value: 'Nearly Sorted', label: 'Near' },
  { value: 'Reversed', label: 'Rev' },
  { value: 'Few Unique', label: 'Few' }
];
const ICON_SHUFFLE = <Shuffle className="w-3.5 h-3.5" />;
const ICON_PLAY = <Play className="w-4 h-4 fill-current" />;
const ICON_PAUSE = <Pause className="w-4 h-4 fill-current" />;
const ICON_RESET = <RotateCcw className="w-4 h-4" />;

const calcMetric = (snaps: SortingSnapshot[]): SortingMetric => {
  let comps = 0;
  let swaps = 0;
  for (const s of snaps) {
    if (s.comparing.length > 0) comps++;
    if (s.swapping.length > 0) swaps++;
  }
  return { ops: snaps.length, comparisons: comps, swaps };
};

const runSortAlgorithm = (algo: SortingAlgorithmType, arr: number[]): SortingSnapshot[] => {
  switch (algo) {
    case 'QuickSort': return quicksort(arr);
    case 'MergeSort': return mergesort(arr);
    case 'HeapSort': return heapsort(arr);
    case 'RadixSort': return radixsort(arr);
    case 'BubbleSort': return bubblesort(arr);
  }
};

interface SortingBarProps {
  value: number;
  heightPercent: number;
  isComparing: boolean;
  isSwapping: boolean;
  isSorted: boolean;
  isPlaying: boolean;
  hideLabel: boolean;
}

const SortingBar = React.memo<SortingBarProps>(
  ({ value, heightPercent, isComparing, isSwapping, isSorted, isPlaying, hideLabel }) => {
    let barColor = 'bg-blue-500/30 border-t border-blue-400/60 hover:bg-blue-500/40 shadow-sm';
    if (isSorted) {
      barColor = isPlaying
        ? 'bg-emerald-500 border-t-2 border-emerald-300'
        : 'bg-emerald-500 border-t-2 border-emerald-300 shadow-[0_0_12px_rgba(16,185,129,0.4)]';
    } else if (isSwapping) {
      barColor = isPlaying
        ? 'bg-rose-500 border-t-2 border-rose-300'
        : 'bg-rose-500 border-t-2 border-rose-300 shadow-[0_0_12px_rgba(244,63,94,0.4)]';
    } else if (isComparing) {
      barColor = isPlaying
        ? 'bg-amber-400 border-t-2 border-amber-200'
        : 'bg-amber-400 border-t-2 border-amber-200 shadow-[0_0_12px_rgba(251,191,36,0.5)]';
    }

    return (
      <div className="group relative flex-1 h-full max-w-[40px] min-w-0">
        {!hideLabel ? (
          <span
            style={{ bottom: `${heightPercent}%` }}
            className="text-[11px] font-mono text-slate-200 mb-1 hidden sm:block absolute left-1/2 -translate-x-1/2 whitespace-nowrap pointer-events-none"
          >
            {value}
          </span>
        ) : (
          <span
            style={{ bottom: `${heightPercent}%` }}
            className="text-[11px] font-mono font-semibold text-white bg-slate-900/90 border border-white/20 px-1 mb-1 rounded shadow-sm pointer-events-none z-10 whitespace-nowrap absolute left-1/2 -translate-x-1/2 hidden group-hover:block"
          >
            {value}
          </span>
        )}
        <div
          style={{ transform: `scaleY(${heightPercent / 100})` }}
          className={cn(
            "w-full h-full origin-bottom rounded-t-md",
            barColor,
            isPlaying ? "will-change-transform" : "transition-[transform,background-color] duration-75 ease-out"
          )}
        />
      </div>
    );
  }
);

interface ArraySizeSliderProps {
  arraySize: number;
  disabled: boolean;
  onChangeArraySize: (size: number) => void;
}

const ArraySizeSlider = React.memo<ArraySizeSliderProps>(({ arraySize, disabled, onChangeArraySize }) => (
  <div className="space-y-1.5">
    <div className="flex justify-between items-center text-xs font-mono text-slate-300">
      <span>Array Size:</span>
      <span className="text-slate-100 font-semibold">{arraySize} items</span>
    </div>
    <Slider
      min={8}
      max={64}
      step={4}
      value={arraySize}
      onValueChange={onChangeArraySize}
      disabled={disabled}
      aria-label="Array size"
      className="w-full"
    />
  </div>
));

interface SortingControlsProps {
  algorithm: SortingAlgorithmType;
  distribution: DistributionType;
  arraySize: number;
  isPlaying: boolean;
  hasSnapshots: boolean;
  onSelectAlgorithm: (algo: SortingAlgorithmType) => void;
  onChangeDistribution: (dist: DistributionType) => void;
  onChangeArraySize: (size: number) => void;
  onShuffle: () => void;
  onSort: () => void;
  onTogglePlayPause: () => void;
  onReset: () => void;
}

const SortingControls = React.memo<SortingControlsProps>(({
  algorithm,
  distribution,
  arraySize,
  isPlaying,
  hasSnapshots,
  onSelectAlgorithm,
  onChangeDistribution,
  onChangeArraySize,
  onShuffle,
  onSort,
  onTogglePlayPause,
  onReset
}) => {
  const handleAlgoChange = useCallback((val: string) => {
    onSelectAlgorithm(val as SortingAlgorithmType);
  }, [onSelectAlgorithm]);

  const handleDistChange = useCallback((val: string) => {
    if (val && !isPlaying) onChangeDistribution(val as DistributionType);
  }, [isPlaying, onChangeDistribution]);

  return (
    <>
      <div>
        <label className="text-xs font-semibold uppercase tracking-wider text-slate-300 mb-1.5 block">
          Sorting Algorithm
        </label>
        <CustomDropdown
          options={SORT_ALGORITHMS}
          value={algorithm}
          onChange={handleAlgoChange}
          disabled={isPlaying}
          aria-label="Sorting Algorithm"
        />
      </div>

      <div className="flex flex-col gap-3 pt-3 border-t border-white/12">
        <span className="text-xs font-semibold uppercase tracking-wider text-slate-300">
          Array Customization
        </span>

        <div>
          <label className="text-xs font-mono text-slate-300 mb-1.5 block">Distribution</label>
          <div className={isPlaying ? 'cursor-not-allowed w-fit' : 'w-fit'}>
            <SegmentedControl
              style={DIST_STYLE}
              items={DIST_ITEMS}
              value={distribution}
              onValueChange={handleDistChange}
              aria-disabled={isPlaying || undefined}
              inert={isPlaying}
            />
          </div>
        </div>

        <ArraySizeSlider
          arraySize={arraySize}
          disabled={isPlaying}
          onChangeArraySize={onChangeArraySize}
        />

        <Button
          variant="glass"
          onClick={onShuffle}
          disabled={isPlaying}
          icon={ICON_SHUFFLE}
          className="w-full btn-compact-xs font-semibold"
        >
          Shuffle Array
        </Button>
      </div>

      <div className="pt-3 border-t border-white/12 flex gap-2">
        <Button
          variant="filled"
          tint="#2563eb"
          onClick={hasSnapshots ? onTogglePlayPause : onSort}
          icon={hasSnapshots && isPlaying ? ICON_PAUSE : ICON_PLAY}
          className="flex-1 font-semibold text-sm"
        >
          {!hasSnapshots ? "Sort Array" : isPlaying ? "Pause" : "Resume"}
        </Button>

        <Button
          variant="glass"
          onClick={onReset}
          icon={ICON_RESET}
          aria-label="Reset array"
          className="btn-icon-md"
        />
      </div>
    </>
  );
});

interface SortingVisualizerProps {
  isActive?: boolean;
  soundEnabled?: boolean;
}

export const SortingVisualizer: React.FC<SortingVisualizerProps> = ({
  isActive = true,
  soundEnabled = true
}) => {
  const soundEnabledRef = useRef(soundEnabled);
  soundEnabledRef.current = soundEnabled;
  const [arraySize, setArraySize] = useState<number>(36);
  const [distribution, setDistribution] = useState<DistributionType>('Random');
  const [array, setArray] = useState<number[]>([]);
  const [snapshots, setSnapshots] = useState<SortingSnapshot[]>([]);
  const [currentIndex, setCurrentIndex] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [speed, setSpeed] = useState<number>(40);
  const [algorithm, setAlgorithm] = useState<SortingAlgorithmType>('QuickSort');
  const [metrics, setMetrics] = useState<Record<SortingAlgorithmType, SortingMetric | null>>({
    QuickSort: null,
    MergeSort: null,
    HeapSort: null,
    RadixSort: null,
    BubbleSort: null
  });

  const snapshotsRef = useRef(snapshots);
  snapshotsRef.current = snapshots;
  const isPlayingRef = useRef(isPlaying);
  isPlayingRef.current = isPlaying;
  const speedRef = useRef(speed);
  speedRef.current = speed;
  const currentIndexRef = useRef(currentIndex);
  currentIndexRef.current = currentIndex;

  const benchmarkTimerRef = useRef<number | null>(null);
  const benchmarkRunIdRef = useRef(0);
  const benchmarkTimersRef = useRef<number[]>([]);
  const benchmarkedArrayRef = useRef<number[] | null>(null);

  const clearPendingBenchmarks = React.useCallback(() => {
    benchmarkRunIdRef.current += 1;
    if (benchmarkTimerRef.current !== null) {
      window.clearTimeout(benchmarkTimerRef.current);
      benchmarkTimerRef.current = null;
    }
    for (const tid of benchmarkTimersRef.current) {
      window.clearTimeout(tid);
    }
    benchmarkTimersRef.current = [];
  }, []);

  const benchmarkArray = React.useCallback((arr: number[], precomputed?: { algo: SortingAlgorithmType; metric: SortingMetric }) => {
    const runId = benchmarkRunIdRef.current;
    const batch: Partial<Record<SortingAlgorithmType, SortingMetric | null>> = {};
    if (precomputed) {
      batch[precomputed.algo] = precomputed.metric;
    }

    const remaining = SORT_ALGORITHMS.filter((a) => !precomputed || a !== precomputed.algo);

    const scheduleSlice = (idx: number) => {
      const tid = window.setTimeout(() => {
        if (benchmarkRunIdRef.current !== runId) return;
        if (idx >= remaining.length) {
          benchmarkedArrayRef.current = arr;
          setMetrics((prev) => ({
            ...prev,
            ...batch
          }));
          return;
        }
        const targetAlgo = remaining[idx];
        const snaps = runSortAlgorithm(targetAlgo, arr);
        batch[targetAlgo] = calcMetric(snaps);
        scheduleSlice(idx + 1);
      }, 0);
      benchmarkTimersRef.current.push(tid);
    };

    scheduleSlice(0);
  }, []);

  const generateArray = React.useCallback((size = arraySize, dist = distribution) => {
    clearPendingBenchmarks();
    benchmarkedArrayRef.current = null;
    setIsPlaying(false);
    setSnapshots([]);
    currentIndexRef.current = 0;
    setCurrentIndex(0);

    const newArr: number[] = [];
    if (dist === 'Random') {
      for (let i = 0; i < size; i++) {
        newArr.push(Math.floor(Math.random() * 85) + 15);
      }
    } else if (dist === 'Nearly Sorted') {
      for (let i = 0; i < size; i++) {
        newArr.push(Math.floor((i / size) * 85) + 15);
      }
      for (let k = 0; k < Math.floor(size / 6); k++) {
        const idx = Math.floor(Math.random() * (size - 1));
        const temp = newArr[idx];
        newArr[idx] = newArr[idx + 1];
        newArr[idx + 1] = temp;
      }
    } else if (dist === 'Reversed') {
      for (let i = 0; i < size; i++) {
        newArr.push(Math.floor(((size - i) / size) * 85) + 15);
      }
    } else if (dist === 'Few Unique') {
      const uniqueVals = [20, 45, 70, 95];
      for (let i = 0; i < size; i++) {
        newArr.push(uniqueVals[Math.floor(Math.random() * uniqueVals.length)]);
      }
    }

    setArray(newArr);
    benchmarkTimerRef.current = window.setTimeout(() => {
      benchmarkTimerRef.current = null;
      benchmarkArray(newArr);
    }, 120);
  }, [arraySize, distribution, benchmarkArray, clearPendingBenchmarks]);

  useEffect(() => {
    generateArray(arraySize, distribution);
  }, [arraySize, distribution, generateArray]);

  useEffect(() => {
    if (!isActive) {
      setIsPlaying(false);
    }
  }, [isActive]);

  useEffect(() => clearPendingBenchmarks, [clearPendingBenchmarks]);

  const arrayRef = useRef(array);
  arrayRef.current = array;
  const algorithmRef = useRef(algorithm);
  algorithmRef.current = algorithm;

  const executeSort = React.useCallback(() => {
    if (soundEnabledRef.current) initAudio();
    clearPendingBenchmarks();
    const runId = benchmarkRunIdRef.current;
    const currArr = arrayRef.current;
    const activeAlgo = algorithmRef.current;
    const snaps = runSortAlgorithm(activeAlgo, currArr);
    const activeMetric = calcMetric(snaps);

    setSnapshots(snaps);
    currentIndexRef.current = 0;
    setCurrentIndex(0);
    setIsPlaying(true);
    setMetrics((prev) => ({
      ...prev,
      [activeAlgo]: activeMetric
    }));

    if (benchmarkedArrayRef.current !== currArr) {
      const tid = window.setTimeout(() => {
        if (benchmarkRunIdRef.current !== runId) return;
        benchmarkArray(currArr, { algo: activeAlgo, metric: activeMetric });
      }, 200);
      benchmarkTimersRef.current.push(tid);
    }
  }, [clearPendingBenchmarks, benchmarkArray]);

  const handleReset = React.useCallback(() => {
    setIsPlaying(false);
    setSnapshots([]);
    currentIndexRef.current = 0;
    setCurrentIndex(0);
    generateArray(arraySize, distribution);
  }, [arraySize, distribution, generateArray]);

  const handleTogglePlayPause = React.useCallback(() => {
    setIsPlaying(prev => !prev);
  }, []);

  const handleScrub = React.useCallback((idx: number) => {
    setIsPlaying(false);
    currentIndexRef.current = idx;
    setCurrentIndex(idx);
  }, []);

  const handleSelectAlgorithm = React.useCallback((algo: SortingAlgorithmType) => {
    setAlgorithm(algo);
    handleReset();
  }, [handleReset]);

  const handleDropdownAlgorithm = React.useCallback((algo: SortingAlgorithmType) => {
    setAlgorithm(algo);
    setSnapshots([]);
    currentIndexRef.current = 0;
    setCurrentIndex(0);
    setIsPlaying(false);
  }, []);

  const handleShuffle = React.useCallback(() => {
    generateArray(arraySize, distribution);
  }, [arraySize, distribution, generateArray]);

  // 60fps RequestAnimationFrame playback loop with sub-millisecond pacing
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

      const speedDelay = Math.max(5, speedRef.current);
      if (accumulated >= speedDelay) {
        const steps = Math.min(Math.floor(accumulated / speedDelay), 10);
        accumulated %= speedDelay;

        const snaps = snapshotsRef.current;
        if (snaps.length > 0) {
          const prev = currentIndexRef.current;
          const nextIdx = Math.min(snaps.length - 1, prev + steps);
          currentIndexRef.current = nextIdx;
          setCurrentIndex(nextIdx);

          const snap = snaps[nextIdx];
          if (snap && soundEnabledRef.current) {
            const activeIdx = snap.comparing[0] ?? snap.swapping[0] ?? 0;
            const val = snap.array[activeIdx] ?? 50;
            playTone(val / 100);
          }

          if (nextIdx >= snaps.length - 1) {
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

  const currentSnapshot = snapshots[currentIndex];
  const displayArray = currentSnapshot ? currentSnapshot.array : array;
  
  const comparingArr = currentSnapshot?.comparing;
  const swappingArr = currentSnapshot?.swapping;
  const sortedArr = currentSnapshot?.sorted;

  const comparingSet = React.useMemo(() => new Set(comparingArr || []), [comparingArr]);
  const swappingSet = React.useMemo(() => new Set(swappingArr || []), [swappingArr]);
  const sortedSet = React.useMemo(() => new Set(sortedArr || []), [sortedArr]);

  const maxValue = React.useMemo(() => Math.max(...(array.length > 0 ? array : [100]), 100), [array]);

  return (
    <div className="flex-1 flex flex-col gap-2.5 sm:gap-3 min-h-0 lg:h-full lg:overflow-hidden">
      <div className="flex-1 flex flex-col lg:flex-row gap-2.5 sm:gap-3 min-h-0 lg:overflow-hidden relative">
        {/* Left Sidebar */}
        <aside aria-label="Sorting controls" className="lg-glass rounded-[24px] overflow-hidden order-2 lg:order-1 w-full lg:w-80 xl:w-[344px] lg:h-full flex flex-col z-20 flex-shrink-0">
          <div className="flex-1 lg:overflow-y-auto p-4 flex flex-col gap-4">
          <SortingControls
            algorithm={algorithm}
            distribution={distribution}
            arraySize={arraySize}
            isPlaying={isPlaying}
            hasSnapshots={snapshots.length > 0}
            onSelectAlgorithm={handleDropdownAlgorithm}
            onChangeDistribution={setDistribution}
            onChangeArraySize={setArraySize}
            onShuffle={handleShuffle}
            onSort={executeSort}
            onTogglePlayPause={handleTogglePlayPause}
            onReset={handleReset}
          />

          {/* Pseudocode Panel - Permanently visible */}
          <CodePanel
            algorithm={algorithm}
            currentLine={currentSnapshot?.currentLine || 1}
          />
          </div>
        </aside>

        {/* Center Arena */}
        <main className="order-1 lg:order-2 flex-1 min-h-[340px] sm:min-h-[420px] lg:min-h-0 lg:h-full flex flex-col items-center justify-center p-2 sm:p-4 lg:p-5 relative overflow-hidden">
          <div className={cn(
            "[contain:layout_style] w-full h-[300px] sm:h-[380px] lg:h-full lg:max-h-[680px] flex items-end justify-center px-3 sm:px-6 pb-4 sm:pb-6 pt-10 sm:pt-14 rounded-[24px] glass-panel-elevated",
            displayArray.length >= 28 ? "gap-0.5" : "gap-1.5 sm:gap-2"
          )}>
            {displayArray.map((value, idx) => (
              <SortingBar
                key={idx}
                value={value}
                heightPercent={Math.max(6, (value / maxValue) * 100)}
                isComparing={comparingSet.has(idx)}
                isSwapping={swappingSet.has(idx)}
                isSorted={sortedSet.has(idx)}
                isPlaying={isPlaying}
                hideLabel={displayArray.length >= 28}
              />
            ))}
          </div>
        </main>

        {/* Right Sidebar: Leaderboard & Bottom Legend */}
        <aside aria-label="Sorting leaderboard" className="lg-glass rounded-[24px] order-3 w-full lg:w-80 xl:w-[344px] lg:h-full flex flex-col justify-between lg:overflow-y-auto z-20 flex-shrink-0">
          <div className="flex-1 lg:overflow-y-auto">
            <SortingLeaderboard
              metrics={metrics}
              currentAlgorithm={algorithm}
              arraySize={array.length}
              onSelectAlgorithm={handleSelectAlgorithm}
            />
          </div>
          <BottomRightLegend domain="sorting" />
        </aside>
      </div>

      {/* Bottom Timeline Control (kept mounted to prevent flex relayout spikes on Sort Array) */}
      <TimelineControl
        currentIndex={currentIndex}
        totalSnapshots={snapshots.length}
        isPlaying={isPlaying}
        onPlayPause={handleTogglePlayPause}
        onScrub={handleScrub}
        onReset={handleReset}
        description={currentSnapshot?.description || ''}
        speed={speed}
        onSpeedChange={setSpeed}
      />
    </div>
  );
};
