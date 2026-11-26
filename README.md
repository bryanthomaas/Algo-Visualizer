# AlgoVision 2.0

A browser-based visualizer for pathfinding, sorting, graph, and binary search tree algorithms. Built with React 19, TypeScript, Tailwind CSS v4, and Vite 8.

![AlgoVision 2.0 Pathfinder](./docs/screenshots/pathfinder.png)

## What It Does

Instead of animating algorithms live inside `setTimeout` loops, every algorithm runs synchronously once and emits an array of immutable snapshots. The playback engine scrubs or steps through those snapshots at 60fps, which makes backward stepping, instant timeline scrubbing, and synchronized pseudocode highlighting trivial and deterministic.

### Pathfinder (20×20 Weighted Isometric Grid)
- **8 algorithms**: Dijkstra, A*, BFS, DFS, Greedy Best-First (GBFS), Bidirectional Dijkstra, Jump Point Search (JPS), and Swarm.
- **Weighted terrain**: Paint walls, swamps (`5×` cost), and mountains (`10×` cost) with Bresenham line interpolation so fast mouse drags never leave gaps. Start and target nodes can be dragged to any cell.
- **4 maze generators**: Recursive Backtracker, Cellular Automata, Randomized Kruskal, and Recursive Division. Every generated maze runs a connectivity check to guarantee a reachable path from start to target.
- **Benchmarking**: Running one algorithm benchmarks the other 7 in chunked async slices and ranks them by path cost first, then step count, flagging suboptimal heuristics against Dijkstra's optimal cost.

### Sorting Lab
![Sorting Lab](./docs/screenshots/sorting-lab.png)

- **5 algorithms**: QuickSort, MergeSort, HeapSort, RadixSort, and BubbleSort.
- **Configurable input**: Adjust array size (`8–64`) and distribution (`Random`, `Nearly Sorted`, `Reversed`, `Few Unique`).
- **Live comparison**: Ranks all 5 algorithms on the same input array by swap count and total recorded operations.

### Trees & Graphs
![Trees and Graphs](./docs/screenshots/trees-and-graphs.png)

- **Graph algorithms**: Kruskal's MST, Prim's MST, and Dijkstra on weighted undirected graphs. Drag vertices on the SVG canvas, switch presets, or add custom nodes and weighted edges.
- **Tree algorithms**: Level-order BFS, DFS (`Pre`, `In`, `Post`), and BST Search/Insert with automatic tree layout.
- **Structure telemetry**: Displays the live Disjoint Set forest, Min-Heap priority queue, FIFO queue, or recursion stack at each step.

## Engineering Notes

- **Structural sharing (`src/core/snapshotHelper.ts`)**: Pathfinder snapshots only clone modified rows of the 20×20 grid rather than deep-copying all 400 cells on every step, allowing `React.memo` row components to skip unchanged rows during playback and scrubbing.
- **Playback loop**: Uses `requestAnimationFrame` with clamped frame deltas (`<= 100ms`) and a speed slider mapped linearly from `200ms` (slow) down to `5ms` (fast) per step.
- **Audio**: Optional Web Audio API oscillator maps traversal progress and bar values to pitch frequencies, with a success chord on completion.

## Running Locally

Requires Node.js 20+.

```bash
git clone https://github.com/bryanthomaas/Algo-Visualizer.git
cd Algo-Visualizer
npm install
npm run dev
```

App runs at `http://localhost:5173`.

## Scripts

```bash
npm run dev       # Start Vite dev server
npm run build     # Type-check (tsc -b) and build production bundle
npm run preview   # Serve production build locally
npm run lint      # Run oxlint across src/ and tests/
npm test          # Run algorithm, contrast, and UI control test suites
```

## Project Layout

```text
src/
├── App.tsx                     # Root layout, domain tabs, Pathfinder state
├── components/
│   ├── Canvas.tsx              # Memoized 2.5D isometric grid
│   ├── CodePanel.tsx           # Pseudocode trace synced to active snapshot line
│   ├── CustomDropdown.tsx      # Keyboard-accessible dropdown portal
│   ├── InfoModal.tsx           # Domain guide modal with focus trap
│   ├── Navbar.tsx              # Top navigation bar and sound switch
│   ├── ScoreBoard.tsx          # Pathfinder benchmark leaderboard
│   ├── TimelineControl.tsx     # Play/pause, step buttons, scrubber, speed slider
│   ├── sorting/                # Sorting bar canvas and leaderboard
│   └── graphs/                 # Interactive SVG graph/tree canvases and customizer
├── core/
│   ├── algorithms/             # Pathfinding algorithms and maze generators
│   ├── sorting/                # Sorting engines
│   ├── graphs/                 # MST, shortest path, and BST engines
│   └── snapshotHelper.ts       # Row-level structural sharing collector
└── utils/                      # Web Audio helper, Bresenham line, dropdown helpers
tests/
├── algorithms.test.ts          # MST weight, shortest path, traversal, maze reachability
├── contrast.test.ts            # Dark-mode WCAG 2.2 AA contrast and layout checks
└── controls.test.ts            # Dropdown and interaction helper tests
```

## License

MIT
