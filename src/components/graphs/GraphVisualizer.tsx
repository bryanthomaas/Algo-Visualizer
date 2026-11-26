import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { Play, Pause, RotateCcw } from 'lucide-react';
import { Button, SegmentedControl, Input } from 'glisse';
import { kruskalMST } from '../../core/graphs/kruskal';
import { primMST } from '../../core/graphs/prim';
import { dijkstraGraph } from '../../core/graphs/dijkstraGraph';
import {
  treeBFS,
  treeDFS,
  bstSearch,
  bstInsert,
  treeToGraphRepresentation,
  layoutTree
} from '../../core/graphs/treeAlgorithms';
import { GRAPH_PRESETS, TREE_PRESETS, buildBSTFromValues } from '../../core/graphs/presets';
import { upsertUndirectedEdge } from '../../core/graphs/edgeUtils';
import type { GraphNode, GraphEdge, TreeNode, GraphSnapshot } from '../../core/graphs/types';
import { GraphCanvas } from './GraphCanvas';
import { TreeCanvas } from './TreeCanvas';
import { GraphLeaderboard, type GraphMetric } from './GraphLeaderboard';
import { GraphCustomizer } from './GraphCustomizer';
import { TimelineControl } from '../TimelineControl';
import { CustomDropdown } from '../CustomDropdown';
import { CodePanel } from '../CodePanel';
import { BottomRightLegend } from '../BottomRightLegend';
import { initAudio, playTone, playSuccessChord } from '../../utils/audio';

type ModeType = 'graph' | 'tree';

type GraphAlgoType = "Kruskal's MST" | "Prim's MST" | 'Dijkstra on Graph';
const GRAPH_ALGORITHMS: GraphAlgoType[] = ["Kruskal's MST", "Prim's MST", 'Dijkstra on Graph'];

type TreeAlgoType = 'Tree BFS' | 'Tree DFS' | 'BST Search';
const TREE_ALGORITHMS: TreeAlgoType[] = ['Tree BFS', 'Tree DFS', 'BST Search'];

const MODE_STYLE = { '--lg-tab-width': '138px' } as React.CSSProperties;
const MODE_ITEMS = [
  { value: 'graph', label: 'Graph Network' },
  { value: 'tree', label: 'Binary Tree' }
];
const DFS_STYLE = { '--lg-tab-width': '92px' } as React.CSSProperties;
const DFS_ITEMS = [
  { value: 'pre', label: 'Pre' },
  { value: 'in', label: 'In' },
  { value: 'post', label: 'Post' }
];
const ICON_PLAY = <Play className="w-4 h-4 fill-current" />;
const ICON_PAUSE = <Pause className="w-4 h-4 fill-current" />;
const ICON_RESET = <RotateCcw className="w-4 h-4" />;

interface GraphControlsProps {
  mode: ModeType;
  graphAlgorithm: GraphAlgoType;
  treeAlgorithm: TreeAlgoType;
  graphNodeIds: string[];
  dijkstraStart: string;
  dijkstraTarget: string;
  dfsOrder: 'pre' | 'in' | 'post';
  bstSearchKey: number;
  isPlaying: boolean;
  hasSnapshots: boolean;
  onChangeMode: (m: ModeType) => void;
  onChangeGraphAlgo: (a: GraphAlgoType) => void;
  onChangeTreeAlgo: (a: TreeAlgoType) => void;
  onChangeDijkstraStart: (s: string) => void;
  onChangeDijkstraTarget: (t: string) => void;
  onChangeDfsOrder: (o: 'pre' | 'in' | 'post') => void;
  onChangeBstSearchKey: (k: number) => void;
  onSearchBST: () => void;
  onSetGraph: (nodes: GraphNode[], edges: GraphEdge[]) => void;
  onAddGraphNode: (node: GraphNode) => void;
  onAddGraphEdge: (source: string, target: string, weight: number) => void;
  onSetTree: (root: TreeNode | null) => void;
  onInsertTreeNode: (value: number) => void;
  onRun: () => void;
  onTogglePlayPause: () => void;
  onReset: () => void;
}

const GraphControls = React.memo<GraphControlsProps>(({
  mode,
  graphAlgorithm,
  treeAlgorithm,
  graphNodeIds,
  dijkstraStart,
  dijkstraTarget,
  dfsOrder,
  bstSearchKey,
  isPlaying,
  hasSnapshots,
  onChangeMode,
  onChangeGraphAlgo,
  onChangeTreeAlgo,
  onChangeDijkstraStart,
  onChangeDijkstraTarget,
  onChangeDfsOrder,
  onChangeBstSearchKey,
  onSearchBST,
  onSetGraph,
  onAddGraphNode,
  onAddGraphEdge,
  onSetTree,
  onInsertTreeNode,
  onRun,
  onTogglePlayPause,
  onReset
}) => {
  const handleModeChange = useCallback((val: string) => {
    if (val && !isPlaying) {
      onChangeMode(val as ModeType);
    }
  }, [isPlaying, onChangeMode]);

  const handleGraphAlgoChange = useCallback((v: string) => {
    onChangeGraphAlgo(v as GraphAlgoType);
  }, [onChangeGraphAlgo]);

  const handleTreeAlgoChange = useCallback((v: string) => {
    onChangeTreeAlgo(v as TreeAlgoType);
  }, [onChangeTreeAlgo]);

  const handleDfsOrderChange = useCallback((val: string) => {
    if (val && !isPlaying) {
      onChangeDfsOrder(val as 'pre' | 'in' | 'post');
    }
  }, [isPlaying, onChangeDfsOrder]);

  const handleBstKeyChange = useCallback((val: string) => {
    onChangeBstSearchKey(parseInt(val) || 0);
  }, [onChangeBstSearchKey]);

  return (
    <>
      <div>
        <label className="text-xs font-semibold uppercase tracking-wider text-slate-300 mb-1.5 block">
          Structure Mode
        </label>
        <div className={isPlaying ? 'cursor-not-allowed w-fit' : 'w-fit'}>
          <SegmentedControl
            style={MODE_STYLE}
            items={MODE_ITEMS}
            value={mode}
            onValueChange={handleModeChange}
            aria-disabled={isPlaying || undefined}
            inert={isPlaying}
          />
        </div>
      </div>

      <div className="flex flex-col gap-2 pt-3 border-t border-white/12">
        <label className="text-xs font-semibold uppercase tracking-wider text-slate-300">
          Target Algorithm
        </label>
        {mode === 'graph' ? (
          <CustomDropdown
            options={GRAPH_ALGORITHMS}
            value={graphAlgorithm}
            onChange={handleGraphAlgoChange}
            disabled={isPlaying}
            aria-label="Target Algorithm"
          />
        ) : (
          <CustomDropdown
            options={TREE_ALGORITHMS}
            value={treeAlgorithm}
            onChange={handleTreeAlgoChange}
            disabled={isPlaying}
            aria-label="Target Algorithm"
          />
        )}
      </div>

      {mode === 'graph' && graphAlgorithm === 'Dijkstra on Graph' && (
        <div className="grid grid-cols-2 gap-2 pt-2 border-t border-white/12">
          <div>
            <label className="text-xs font-mono text-slate-300 mb-1 block">Start Node</label>
            <CustomDropdown
              options={graphNodeIds}
              value={dijkstraStart}
              onChange={onChangeDijkstraStart}
              disabled={isPlaying}
              aria-label="Start Node"
            />
          </div>
          <div>
            <label className="text-xs font-mono text-slate-300 mb-1 block">Target Node</label>
            <CustomDropdown
              options={graphNodeIds}
              value={dijkstraTarget}
              onChange={onChangeDijkstraTarget}
              disabled={isPlaying}
              aria-label="Target Node"
            />
          </div>
        </div>
      )}

      {mode === 'tree' && treeAlgorithm === 'Tree DFS' && (
        <div className="pt-2 border-t border-white/12">
          <label className="text-xs font-mono text-slate-300 mb-1.5 block">DFS Traversal Order</label>
          <div className={isPlaying ? 'cursor-not-allowed w-fit' : 'w-fit'}>
            <SegmentedControl
              style={DFS_STYLE}
              items={DFS_ITEMS}
              value={dfsOrder}
              onValueChange={handleDfsOrderChange}
              aria-disabled={isPlaying || undefined}
              inert={isPlaying}
            />
          </div>
        </div>
      )}

      {mode === 'tree' && treeAlgorithm === 'BST Search' && (
        <div className="pt-2 border-t border-white/12">
          <label className="text-xs font-mono text-slate-300 mb-1 block">Search Key</label>
          <div className="flex gap-2 items-center">
            <Input
              value={String(bstSearchKey)}
              onValueChange={handleBstKeyChange}
              disabled={isPlaying}
              aria-label="BST search key"
              className="input-w-24 text-center font-mono text-xs"
            />
            <Button
              variant="glass"
              onClick={onSearchBST}
              disabled={isPlaying}
              className="flex-1 btn-compact-xs font-semibold"
            >
              Search
            </Button>
          </div>
        </div>
      )}

      <GraphCustomizer
        mode={mode}
        nodeIds={graphNodeIds}
        onSetGraph={onSetGraph}
        onAddNode={onAddGraphNode}
        onAddEdge={onAddGraphEdge}
        onSetTree={onSetTree}
        onInsertTreeNode={onInsertTreeNode}
        disabled={isPlaying}
      />

      <div className="pt-2 border-t border-white/12 flex gap-2">
        <Button
          variant="filled"
          tint="#2563eb"
          onClick={hasSnapshots ? onTogglePlayPause : onRun}
          icon={hasSnapshots && isPlaying ? ICON_PAUSE : ICON_PLAY}
          className="flex-1 font-semibold text-sm"
        >
          {!hasSnapshots ? "Run Algorithm" : isPlaying ? "Pause" : "Resume"}
        </Button>

        <Button
          variant="glass"
          onClick={onReset}
          icon={ICON_RESET}
          aria-label="Reset visualization"
          className="btn-icon-md"
        />
      </div>
    </>
  );
});

interface GraphVisualizerProps {
  isActive?: boolean;
  soundEnabled?: boolean;
}

export const GraphVisualizer: React.FC<GraphVisualizerProps> = ({
  isActive = true,
  soundEnabled = true
}) => {
  const soundEnabledRef = useRef(soundEnabled);
  soundEnabledRef.current = soundEnabled;
  const [mode, setMode] = useState<ModeType>('graph');
  const [graphAlgorithm, setGraphAlgorithm] = useState<GraphAlgoType>("Kruskal's MST");
  const [treeAlgorithm, setTreeAlgorithm] = useState<TreeAlgoType>('Tree BFS');

  const [graphNodes, setGraphNodes] = useState<GraphNode[]>(GRAPH_PRESETS[0].nodes);
  const [graphEdges, setGraphEdges] = useState<GraphEdge[]>(GRAPH_PRESETS[0].edges);
  const [dijkstraStart, setDijkstraStart] = useState<string>('A');
  const [dijkstraTarget, setDijkstraTarget] = useState<string>('G');

  const [treeRoot, setTreeRoot] = useState<TreeNode | null>(() => {
    const root = buildBSTFromValues(TREE_PRESETS[0].values);
    if (root) layoutTree(root);
    return root;
  });
  const [dfsOrder, setDfsOrder] = useState<'pre' | 'in' | 'post'>('pre');
  const [bstSearchKey, setBstSearchKey] = useState<number>(25);

  const [snapshots, setSnapshots] = useState<GraphSnapshot[]>([]);
  const [currentIndex, setCurrentIndex] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [speed, setSpeed] = useState<number>(50);

  const [metrics, setMetrics] = useState<Record<string, GraphMetric | null>>({
    Kruskal: null,
    Prim: null,
    'Dijkstra (Graph)': null,
    'Tree BFS': null,
    'Tree DFS': null,
    'BST Search': null
  });

  const snapshotsRef = useRef(snapshots);
  snapshotsRef.current = snapshots;
  const isPlayingRef = useRef(isPlaying);
  isPlayingRef.current = isPlaying;
  const speedRef = useRef(speed);
  speedRef.current = speed;
  const currentIndexRef = useRef(currentIndex);
  currentIndexRef.current = currentIndex;

  const activeAlgorithmName = mode === 'graph' ? graphAlgorithm : treeAlgorithm;

  const benchmarkGraphAlgorithms = useCallback((nodes: GraphNode[], edges: GraphEdge[]) => {
    const kSnaps = kruskalMST(nodes, edges);
    const pSnaps = primMST(nodes, edges);
    const dSnaps = dijkstraGraph(nodes, edges, dijkstraStart, dijkstraTarget);

    const kLast = kSnaps[kSnaps.length - 1];
    const pLast = pSnaps[pSnaps.length - 1];
    const dLast = dSnaps[dSnaps.length - 1];

    setMetrics((prev) => ({
      ...prev,
      Kruskal: {
        ops: kSnaps.length,
        weightOrCost: kLast?.mstWeight ?? 0
      },
      Prim: {
        ops: pSnaps.length,
        weightOrCost: pLast?.mstWeight ?? 0
      },
      'Dijkstra (Graph)': {
        ops: dSnaps.length,
        weightOrCost: dLast?.pathCost ?? 0
      }
    }));
  }, [dijkstraStart, dijkstraTarget]);

  const benchmarkTreeAlgorithms = useCallback((root: TreeNode | null) => {
    if (!root) return;
    const bRes = treeBFS(root);
    const dRes = treeDFS(root, dfsOrder);
    const sSnaps = bstSearch(root, bstSearchKey);

    setMetrics((prev) => ({
      ...prev,
      'Tree BFS': {
        ops: bRes.snapshots.length,
        weightOrCost: bRes.traversalOrder.length
      },
      'Tree DFS': {
        ops: dRes.snapshots.length,
        weightOrCost: dRes.traversalOrder.length
      },
      'BST Search': {
        ops: sSnaps.length,
        weightOrCost: sSnaps.length
      }
    }));
  }, [dfsOrder, bstSearchKey]);

  const graphNodesRef = useRef(graphNodes);
  const graphEdgesRef = useRef(graphEdges);
  graphNodesRef.current = graphNodes;
  graphEdgesRef.current = graphEdges;

  const nodeIdsKey = graphNodes.map((n) => n.id).join(',');
  const graphNodeIds = useMemo(
    () => (nodeIdsKey ? nodeIdsKey.split(',') : []),
    [nodeIdsKey]
  );

  const graphTopologyKey = `${graphEdges.map((e) => `${e.source}-${e.target}-${e.weight}`).join('|')}::${nodeIdsKey}`;

  useEffect(() => {
    if (!isActive) {
      setIsPlaying(false);
    }
  }, [isActive]);

  useEffect(() => {
    benchmarkGraphAlgorithms(graphNodesRef.current, graphEdgesRef.current);
  }, [graphTopologyKey, benchmarkGraphAlgorithms]);

  useEffect(() => {
    benchmarkTreeAlgorithms(treeRoot);
  }, [treeRoot, benchmarkTreeAlgorithms]);

  const graphAlgorithmRef = useRef(graphAlgorithm);
  graphAlgorithmRef.current = graphAlgorithm;
  const treeAlgorithmRef = useRef(treeAlgorithm);
  treeAlgorithmRef.current = treeAlgorithm;
  const modeRef = useRef(mode);
  modeRef.current = mode;
  const treeRootRef = useRef(treeRoot);
  treeRootRef.current = treeRoot;
  const dfsOrderRef = useRef(dfsOrder);
  dfsOrderRef.current = dfsOrder;
  const bstSearchKeyRef = useRef(bstSearchKey);
  bstSearchKeyRef.current = bstSearchKey;
  const dijkstraStartRef = useRef(dijkstraStart);
  dijkstraStartRef.current = dijkstraStart;
  const dijkstraTargetRef = useRef(dijkstraTarget);
  dijkstraTargetRef.current = dijkstraTarget;

  const executeGraphAlgorithm = useCallback((algo: GraphAlgoType) => {
    if (soundEnabledRef.current) initAudio();
    const nodes = graphNodesRef.current;
    const edges = graphEdgesRef.current;
    let snaps: GraphSnapshot[] = [];
    switch (algo) {
      case "Kruskal's MST":
        snaps = kruskalMST(nodes, edges);
        break;
      case "Prim's MST":
        snaps = primMST(nodes, edges, nodes[0]?.id || 'A');
        break;
      case 'Dijkstra on Graph':
        snaps = dijkstraGraph(nodes, edges, dijkstraStartRef.current, dijkstraTargetRef.current);
        break;
    }
    setSnapshots(snaps);
    currentIndexRef.current = 0;
    setCurrentIndex(0);
    setIsPlaying(true);
  }, []);

  const executeTreeAlgorithm = useCallback((algo: TreeAlgoType) => {
    const root = treeRootRef.current;
    if (!root) return;
    if (soundEnabledRef.current) initAudio();
    let snaps: GraphSnapshot[] = [];
    switch (algo) {
      case 'Tree BFS':
        snaps = treeBFS(root).snapshots;
        break;
      case 'Tree DFS':
        snaps = treeDFS(root, dfsOrderRef.current).snapshots;
        break;
      case 'BST Search':
        snaps = bstSearch(root, bstSearchKeyRef.current);
        break;
    }
    setSnapshots(snaps);
    currentIndexRef.current = 0;
    setCurrentIndex(0);
    setIsPlaying(true);
  }, []);

  const handleRun = useCallback(() => {
    if (modeRef.current === 'graph') {
      executeGraphAlgorithm(graphAlgorithmRef.current);
    } else {
      executeTreeAlgorithm(treeAlgorithmRef.current);
    }
  }, [executeGraphAlgorithm, executeTreeAlgorithm]);

  const handleReset = useCallback(() => {
    setIsPlaying(false);
    setSnapshots([]);
    currentIndexRef.current = 0;
    setCurrentIndex(0);
  }, []);

  const handleTogglePlayPause = useCallback(() => {
    setIsPlaying(prev => !prev);
  }, []);

  const handleScrub = useCallback((idx: number) => {
    setIsPlaying(false);
    currentIndexRef.current = idx;
    setCurrentIndex(idx);
  }, []);

  const handleSelectAlgorithm = useCallback((algo: string) => {
    if (mode === 'graph') {
      if (algo === 'Kruskal') setGraphAlgorithm("Kruskal's MST");
      else if (algo === 'Prim') setGraphAlgorithm("Prim's MST");
      else if (algo === 'Dijkstra (Graph)') setGraphAlgorithm('Dijkstra on Graph');
    } else {
      if (algo === 'Tree BFS' || algo === 'Tree DFS' || algo === 'BST Search') {
        setTreeAlgorithm(algo as TreeAlgoType);
      }
    }
    handleReset();
  }, [mode, handleReset]);

  const handleChangeMode = useCallback((m: ModeType) => {
    setMode(m);
    handleReset();
  }, [handleReset]);

  const handleChangeGraphAlgo = useCallback((a: GraphAlgoType) => {
    setGraphAlgorithm(a);
    handleReset();
  }, [handleReset]);

  const handleChangeTreeAlgo = useCallback((a: TreeAlgoType) => {
    setTreeAlgorithm(a);
    handleReset();
  }, [handleReset]);

  const handleChangeDfsOrder = useCallback((o: 'pre' | 'in' | 'post') => {
    setDfsOrder(o);
    handleReset();
  }, [handleReset]);

  const handleSearchBST = useCallback(() => {
    executeTreeAlgorithm('BST Search');
  }, [executeTreeAlgorithm]);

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

          const progress = nextIdx / (snaps.length - 1 || 1);
          if (soundEnabledRef.current) {
            playTone(progress, 0.08);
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

  const handleNodeDrag = useCallback((id: string, x: number, y: number) => {
    setGraphNodes((prev) =>
      prev.map((n) => (n.id === id ? { ...n, x: Math.round(x), y: Math.round(y) } : n))
    );
  }, []);

  const handleSetGraph = useCallback((nodes: GraphNode[], edges: GraphEdge[]) => {
    handleReset();
    setGraphNodes(nodes);
    setGraphEdges(edges);
    if (!nodes.some((n) => n.id === dijkstraStartRef.current)) {
      setDijkstraStart(nodes[0]?.id || 'A');
    }
    if (!nodes.some((n) => n.id === dijkstraTargetRef.current)) {
      setDijkstraTarget(nodes[nodes.length - 1]?.id || 'B');
    }
  }, [handleReset]);

  const handleAddGraphNode = useCallback((node: GraphNode) => {
    handleSetGraph([...graphNodesRef.current, node], graphEdgesRef.current);
  }, [handleSetGraph]);

  const handleAddGraphEdge = useCallback((source: string, target: string, weight: number) => {
    handleSetGraph(
      graphNodesRef.current,
      upsertUndirectedEdge(graphEdgesRef.current, source, target, weight)
    );
  }, [handleSetGraph]);

  const handleSetTree = useCallback((root: TreeNode | null) => {
    handleReset();
    if (root) layoutTree(root);
    setTreeRoot(root);
  }, [handleReset]);

  const handleInsertTreeNode = useCallback((value: number) => {
    handleReset();
    const res = bstInsert(treeRootRef.current, value);
    if (res.root) layoutTree(res.root);
    setTreeRoot(res.root);
  }, [handleReset]);

  const currentSnapshot = snapshots[currentIndex];
  const displayNodes = currentSnapshot ? currentSnapshot.nodes : graphNodes;
  const displayEdges = currentSnapshot ? currentSnapshot.edges : graphEdges;

  const currentTreeRepresentation =
    mode === 'tree' && currentSnapshot
      ? currentSnapshot
      : mode === 'tree' && treeRoot
      ? treeToGraphRepresentation(treeRoot)
      : null;

  return (
    <div className="flex-1 flex flex-col gap-2.5 sm:gap-3 min-h-0 lg:h-full lg:overflow-hidden">
      <div className="flex-1 flex flex-col lg:flex-row gap-2.5 sm:gap-3 min-h-0 lg:overflow-hidden relative">
        {/* Left Sidebar */}
        <aside aria-label="Graph and tree controls" className="lg-glass rounded-[24px] overflow-hidden order-2 lg:order-1 w-full lg:w-80 xl:w-[344px] lg:h-full flex flex-col z-20 flex-shrink-0">
          <div className="flex-1 lg:overflow-y-auto p-4 flex flex-col gap-4">
          <GraphControls
            mode={mode}
            graphAlgorithm={graphAlgorithm}
            treeAlgorithm={treeAlgorithm}
            graphNodeIds={graphNodeIds}
            dijkstraStart={dijkstraStart}
            dijkstraTarget={dijkstraTarget}
            dfsOrder={dfsOrder}
            bstSearchKey={bstSearchKey}
            isPlaying={isPlaying}
            hasSnapshots={snapshots.length > 0}
            onChangeMode={handleChangeMode}
            onChangeGraphAlgo={handleChangeGraphAlgo}
            onChangeTreeAlgo={handleChangeTreeAlgo}
            onChangeDijkstraStart={setDijkstraStart}
            onChangeDijkstraTarget={setDijkstraTarget}
            onChangeDfsOrder={handleChangeDfsOrder}
            onChangeBstSearchKey={setBstSearchKey}
            onSearchBST={handleSearchBST}
            onSetGraph={handleSetGraph}
            onAddGraphNode={handleAddGraphNode}
            onAddGraphEdge={handleAddGraphEdge}
            onSetTree={handleSetTree}
            onInsertTreeNode={handleInsertTreeNode}
            onRun={handleRun}
            onTogglePlayPause={handleTogglePlayPause}
            onReset={handleReset}
          />

          {/* Pseudocode Panel - Permanently visible */}
          <CodePanel
            algorithm={activeAlgorithmName}
            currentLine={currentSnapshot?.currentLine || 1}
          />
          </div>
        </aside>

        {/* Center Arena */}
        <main className="order-1 lg:order-2 flex-1 min-h-[340px] sm:min-h-[420px] lg:min-h-0 lg:h-full flex items-center justify-center p-2 sm:p-4 lg:p-5 relative overflow-hidden">
          <div className="w-full h-[320px] sm:h-[400px] lg:h-full lg:max-h-[680px] glass-panel-elevated rounded-[24px] flex items-center justify-center overflow-hidden">
            {mode === 'graph' ? (
              <GraphCanvas
                nodes={displayNodes}
                edges={displayEdges}
                onNodeDrag={handleNodeDrag}
                isInteractive={snapshots.length === 0}
              />
            ) : (
              <TreeCanvas
                nodes={currentTreeRepresentation?.nodes || []}
                edges={currentTreeRepresentation?.edges || []}
              />
            )}
          </div>
        </main>

        {/* Right Sidebar: Leaderboard & Bottom Legend */}
        <aside aria-label="Graph and tree leaderboard" className="lg-glass rounded-[24px] order-3 w-full lg:w-80 xl:w-[344px] lg:h-full flex flex-col justify-between lg:overflow-y-auto z-20 flex-shrink-0">
          <div className="flex-1 lg:overflow-y-auto">
            <GraphLeaderboard
              mode={mode}
              currentAlgorithm={activeAlgorithmName}
              metrics={metrics}
              telemetry={currentSnapshot?.telemetry}
              onSelectAlgorithm={handleSelectAlgorithm}
            />
          </div>
          <BottomRightLegend domain="graphs" />
        </aside>
      </div>

      {/* Bottom Timeline Control (kept mounted to prevent flex relayout spikes on Run Algorithm) */}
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
