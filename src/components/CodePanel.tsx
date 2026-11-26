import React, { useState } from 'react';
import { ChevronDown, Code2 } from 'lucide-react';
import { Button } from 'glisse';
import { cn } from '../utils/cn';

interface CodePanelProps {
  algorithm: string;
  currentLine: number;
}

const DIJKSTRA_CODE = [
  { id: 1, text: "function Dijkstra(Graph, source):" },
  { id: 2, text: "  for each vertex v in Graph:" },
  { id: 3, text: "    dist[v] ← infinity" },
  { id: 4, text: "    prev[v] ← undefined" },
  { id: 5, text: "    add v to Q" },
  { id: 6, text: "  dist[source] ← 0" },
  { id: 7, text: "  while Q is not empty:" },
  { id: 8, text: "    u ← vertex in Q with min dist[u]" },
  { id: 9, text: "    remove u from Q" },
  { id: 10, text: "    for each neighbor v of u:" },
  { id: 11, text: "      alt ← dist[u] + length(u, v)" },
  { id: 12, text: "      if alt < dist[v]:" },
  { id: 13, text: "        dist[v] ← alt" },
  { id: 14, text: "        prev[v] ← u" },
];

const ASTAR_CODE = [
  { id: 1, text: "function A_Star(start, goal):" },
  { id: 2, text: "  openSet := {start}" },
  { id: 3, text: "  gScore[start] := 0" },
  { id: 4, text: "  fScore[start] := h(start)" },
  { id: 5, text: "  while openSet is not empty:" },
  { id: 6, text: "    current := lowest fScore[] node" },
  { id: 7, text: "    if current = goal:" },
  { id: 8, text: "      return reconstruct_path()" },
  { id: 9, text: "    openSet.Remove(current)" },
  { id: 10, text: "    for each neighbor:" },
  { id: 11, text: "      tent_gScore := gScore + d" },
  { id: 12, text: "      if tent_gScore < gScore:" },
  { id: 13, text: "        cameFrom[n] := current" },
  { id: 14, text: "        gScore[n] := tent_gScore" },
  { id: 15, text: "        fScore[n] := tent_gScore + h" },
];

const BFS_CODE = [
  { id: 1, text: "function BFS(start, goal):" },
  { id: 2, text: "  Queue Q := {start}" },
  { id: 3, text: "  mark start as visited" },
  { id: 4, text: "  while Q is not empty:" },
  { id: 5, text: "    current := Q.dequeue()" },
  { id: 6, text: "    if current = goal:" },
  { id: 7, text: "      return reconstruct_path()" },
  { id: 8, text: "    for each neighbor:" },
  { id: 9, text: "      if neighbor is not visited:" },
  { id: 10, text: "        mark neighbor as visited" },
  { id: 11, text: "        cameFrom[n] := current" },
  { id: 12, text: "        Q.enqueue(neighbor)" },
];

const DFS_CODE = [
  { id: 1, text: "function DFS(start, goal):" },
  { id: 2, text: "  Stack S := {start}" },
  { id: 3, text: "  while S is not empty:" },
  { id: 4, text: "    current := S.pop()" },
  { id: 5, text: "    if current is not visited:" },
  { id: 6, text: "      mark current as visited" },
  { id: 7, text: "      if current = goal:" },
  { id: 8, text: "        return reconstruct_path()" },
  { id: 9, text: "      for each neighbor:" },
  { id: 10, text: "        cameFrom[n] := current" },
  { id: 11, text: "        S.push(neighbor)" },
];

const GBFS_CODE = [
  { id: 1, text: "function Greedy_Best_First(start, goal):" },
  { id: 2, text: "  PriorityQueue PQ := {start}" },
  { id: 3, text: "  while PQ is not empty:" },
  { id: 4, text: "    current := PQ.dequeue() (min h)" },
  { id: 5, text: "    if current = goal:" },
  { id: 6, text: "      return reconstruct_path()" },
  { id: 7, text: "    mark current as visited" },
  { id: 8, text: "    for each neighbor:" },
  { id: 9, text: "      if neighbor is not visited:" },
  { id: 10, text: "        cameFrom[n] := current" },
  { id: 11, text: "        PQ.enqueue(neighbor)" },
];

const BIDIJKSTRA_CODE = [
  { id: 1, text: "function Bidirectional_Dijkstra(start, goal):" },
  { id: 2, text: "  openSetF := {start}, openSetB := {goal}" },
  { id: 3, text: "  while openSetF and openSetB not empty:" },
  { id: 4, text: "    currentF := min dist node in openSetF" },
  { id: 5, text: "    if currentF in openSetB: return path" },
  { id: 6, text: "    expand currentF neighbors into openSetF" },
  { id: 7, text: "    currentB := min dist node in openSetB" },
  { id: 8, text: "    if currentB in openSetF: return path" },
  { id: 9, text: "    expand currentB neighbors into openSetB" },
  { id: 10, text: "  return No_Path_Found" },
];

const JPS_CODE = [
  { id: 1, text: "function Jump_Point_Search(start, goal):" },
  { id: 2, text: "  openSet := {start}" },
  { id: 3, text: "  while openSet is not empty:" },
  { id: 4, text: "    current := lowest fScore[] in openSet" },
  { id: 5, text: "    for each direction d from current:" },
  { id: 6, text: "      jumpPoint := jump(current, d, goal)" },
  { id: 7, text: "      if jumpPoint valid & not visited:" },
  { id: 8, text: "        update jumpPoint distances & parent" },
  { id: 9, text: "        openSet.add(jumpPoint)" },
  { id: 10, text: "  return No_Path_Found" },
];

const SWARM_CODE = [
  { id: 1, text: "function Swarm_Algorithm(start, goal):" },
  { id: 2, text: "  priorityQueue := {start}" },
  { id: 3, text: "  while priorityQueue is not empty:" },
  { id: 4, text: "    current := pop lowest cost node" },
  { id: 5, text: "    if current = goal: return path" },
  { id: 6, text: "    for each neighbor of current:" },
  { id: 7, text: "      cost := g(current) + w(c, n) + h(n, goal)" },
  { id: 8, text: "      if cost < neighbor.cost:" },
  { id: 9, text: "        neighbor.cost := cost" },
  { id: 10, text: "        priorityQueue.push(neighbor)" },
];

const KRUSKAL_CODE = [
  { id: 1, text: "function Kruskal(Graph):" },
  { id: 2, text: "  sort edges by weight ascending" },
  { id: 3, text: "  initialize DisjointSet for each vertex" },
  { id: 4, text: "  for each edge (u, v) in sorted edges:" },
  { id: 5, text: "    if find(u) != find(v):" },
  { id: 6, text: "      union(u, v)" },
  { id: 7, text: "      add (u, v) to MST" },
  { id: 8, text: "  return MST" }
];

const PRIM_CODE = [
  { id: 1, text: "function Prim(Graph, startNode):" },
  { id: 2, text: "  visited := {startNode}" },
  { id: 3, text: "  PQ := min-priority queue of incident edges" },
  { id: 4, text: "  while PQ not empty and |visited| < |V|:" },
  { id: 5, text: "    edge (u, v) := extractMin(PQ)" },
  { id: 6, text: "    if v not in visited:" },
  { id: 7, text: "      visited.add(v)" },
  { id: 8, text: "      add (u, v) to MST" },
  { id: 9, text: "      insert all cut edges from v into PQ" },
  { id: 10, text: "  return MST" }
];

const GRAPH_DIJKSTRA_CODE = [
  { id: 1, text: "function Dijkstra(Graph, start, target):" },
  { id: 2, text: "  dist[all] := infinity, dist[start] := 0" },
  { id: 3, text: "  PQ := min-priority queue with (start, 0)" },
  { id: 4, text: "  while PQ is not empty:" },
  { id: 5, text: "    (u, d) := extractMin(PQ)" },
  { id: 6, text: "    if u = target: return reconstruct(prev)" },
  { id: 7, text: "    for each neighbor (u, v, weight):" },
  { id: 8, text: "      if dist[u] + weight < dist[v]:" },
  { id: 9, text: "        dist[v] := dist[u] + weight" },
  { id: 10, text: "        prev[v] := u" },
  { id: 11, text: "        PQ.insertOrUpdate(v, dist[v])" }
];

const TREE_BFS_CODE = [
  { id: 1, text: "function Tree_BFS(root):" },
  { id: 2, text: "  queue := [root]" },
  { id: 3, text: "  while queue is not empty:" },
  { id: 4, text: "    node := queue.popFront()" },
  { id: 5, text: "    visit(node)" },
  { id: 6, text: "    if node.left: queue.pushBack(node.left)" },
  { id: 7, text: "    if node.right: queue.pushBack(node.right)" }
];

const TREE_DFS_CODE = [
  { id: 1, text: "function Tree_DFS(node, order):" },
  { id: 2, text: "  if node is null: return" },
  { id: 3, text: "  if order = pre: visit(node)" },
  { id: 4, text: "  Tree_DFS(node.left, order)" },
  { id: 5, text: "  if order = in: visit(node)" },
  { id: 6, text: "  Tree_DFS(node.right, order)" },
  { id: 7, text: "  if order = post: visit(node)" }
];

const BST_SEARCH_CODE = [
  { id: 1, text: "function BST_Search(node, key):" },
  { id: 2, text: "  if node is null: return not_found" },
  { id: 3, text: "  if node.value = key: return node" },
  { id: 4, text: "  if key < node.value:" },
  { id: 5, text: "    return BST_Search(node.left, key)" },
  { id: 6, text: "  else:" },
  { id: 7, text: "    return BST_Search(node.right, key)" }
];

const QUICKSORT_CODE = [
  { id: 1, text: "function QuickSort(arr, low, high):" },
  { id: 2, text: "  if low < high:" },
  { id: 3, text: "    p := Partition(arr, low, high)" },
  { id: 4, text: "    QuickSort(arr, low, p - 1)" },
  { id: 5, text: "    pivot := arr[high]" },
  { id: 6, text: "    QuickSort(arr, p + 1, high)" },
  { id: 7, text: "function Partition(arr, low, high):" },
  { id: 8, text: "  for j := low to high - 1:" },
  { id: 9, text: "    if arr[j] <= pivot: swap(arr[++i], arr[j])" },
  { id: 10, text: "  swap(arr[i + 1], arr[high])" },
  { id: 11, text: "  return i + 1" },
  { id: 12, text: "function swap(a, b): temp := a; a := b; b := temp" },
  { id: 13, text: "  place pivot into final partition slot" },
  { id: 14, text: "  recurse on left partition" },
  { id: 15, text: "  recurse on right partition" },
  { id: 16, text: "  confirm sub-array partitioning" },
  { id: 20, text: "return sorted array" },
];

const MERGESORT_CODE = [
  { id: 1, text: "function MergeSort(arr, left, right):" },
  { id: 2, text: "  if left >= right: return" },
  { id: 3, text: "  mid := (left + right) / 2" },
  { id: 4, text: "  MergeSort(arr, left, mid)" },
  { id: 5, text: "  MergeSort(arr, mid + 1, right)" },
  { id: 6, text: "  Merge(arr, left, mid, right)" },
  { id: 7, text: "function Merge(arr, left, mid, right):" },
  { id: 8, text: "  copy to temp, i := left, j := mid + 1" },
  { id: 9, text: "  while i <= mid and j <= right:" },
  { id: 10, text: "    if arr[i] <= arr[j]: temp.push(arr[i++])" },
  { id: 11, text: "    else: temp.push(arr[j++])" },
  { id: 14, text: "  copy remaining elements from left/right" },
  { id: 17, text: "  write temp back into arr[left..right]" },
  { id: 20, text: "return sorted array" },
];

const HEAPSORT_CODE = [
  { id: 1, text: "function HeapSort(arr):" },
  { id: 2, text: "  buildMaxHeap(arr)" },
  { id: 3, text: "  for i := n - 1 down to 1:" },
  { id: 4, text: "    swap(arr[0], arr[i])" },
  { id: 5, text: "    heapify(arr, i, 0)" },
  { id: 6, text: "function heapify(arr, size, root):" },
  { id: 7, text: "  largest := root, left := 2*root + 1, right := 2*root + 2" },
  { id: 8, text: "  if left < size and arr[left] > arr[largest]:" },
  { id: 9, text: "    largest := left" },
  { id: 10, text: "  if right < size and arr[right] > arr[largest]:" },
  { id: 11, text: "    largest := right" },
  { id: 12, text: "  if largest != root: swap(arr[root], arr[largest])" },
  { id: 15, text: "  swap root with end of heap" },
  { id: 18, text: "return sorted array" },
];

const RADIXSORT_CODE = [
  { id: 1, text: "function RadixSort(arr):" },
  { id: 2, text: "  maxVal := max(arr)" },
  { id: 3, text: "  for exp := 1; maxVal / exp > 0; exp *= 10:" },
  { id: 4, text: "    count := Array(10).fill(0)" },
  { id: 5, text: "    for i := 0 to n - 1: count[digit]++" },
  { id: 6, text: "    for i := 1 to 9: count[i] += count[i - 1]" },
  { id: 7, text: "    output[count[digit] - 1] := arr[i]" },
  { id: 8, text: "    count[digit]--" },
  { id: 10, text: "    for i := 0 to n - 1: arr[i] := output[i]" },
  { id: 12, text: "return sorted array" },
];

const BUBBLESORT_CODE = [
  { id: 1, text: "function BubbleSort(arr):" },
  { id: 2, text: "  n := arr.length" },
  { id: 3, text: "  for i := 0 to n - 2:" },
  { id: 4, text: "    for j := 0 to n - i - 2:" },
  { id: 5, text: "      if arr[j] > arr[j + 1]:" },
  { id: 6, text: "        swap(arr[j], arr[j + 1])" },
  { id: 7, text: "        swapped := true" },
  { id: 8, text: "    if not swapped: break" },
  { id: 9, text: "    mark arr[n - i - 1] as sorted" },
  { id: 12, text: "return sorted array" },
];

const CODE_HEADER_STYLE: React.CSSProperties = {
  justifyContent: 'space-between',
  borderRadius: 0,
  padding: '10px 12px',
  height: 'auto',
  minHeight: '40px',
};

const CodePanelHeader = React.memo<{ isExpanded: boolean; onToggle: () => void }>(({ isExpanded, onToggle }) => (
  <Button
    variant="glass"
    type="button"
    onClick={onToggle}
    aria-expanded={isExpanded}
    className="w-full transition-colors"
    style={CODE_HEADER_STYLE}
  >
    <span className="flex items-center justify-between w-full gap-2">
      <span className="flex items-center gap-2">
        <Code2 className="w-4 h-4 text-sky-400 flex-shrink-0" />
        <span className="text-xs font-semibold uppercase tracking-wider text-slate-100 text-left">
          Pseudocode Execution Trace
        </span>
      </span>
      <ChevronDown
        className={cn(
          "w-4 h-4 text-slate-300 transition-transform duration-200 flex-shrink-0",
          isExpanded ? "rotate-180" : ""
        )}
      />
    </span>
  </Button>
));

export const CodePanel: React.FC<CodePanelProps> = React.memo(({ algorithm, currentLine }) => {
  const [isExpanded, setIsExpanded] = useState<boolean>(true);
  const handleToggle = React.useCallback(() => setIsExpanded(prev => !prev), []);

  const getCodeLines = () => {
    switch (algorithm) {
      case 'Dijkstra': return DIJKSTRA_CODE;
      case 'A*': return ASTAR_CODE;
      case 'BFS': return BFS_CODE;
      case 'DFS': return DFS_CODE;
      case 'GBFS': return GBFS_CODE;
      case 'Bidirectional Dijkstra': return BIDIJKSTRA_CODE;
      case 'Jump Point Search': return JPS_CODE;
      case 'Swarm': return SWARM_CODE;
      case 'Kruskal':
      case "Kruskal's MST": return KRUSKAL_CODE;
      case 'Prim':
      case "Prim's MST": return PRIM_CODE;
      case 'Dijkstra (Graph)':
      case 'Dijkstra on Graph': return GRAPH_DIJKSTRA_CODE;
      case 'Tree BFS': return TREE_BFS_CODE;
      case 'Tree DFS': return TREE_DFS_CODE;
      case 'BST Search': return BST_SEARCH_CODE;
      case 'QuickSort': return QUICKSORT_CODE;
      case 'MergeSort': return MERGESORT_CODE;
      case 'HeapSort': return HEAPSORT_CODE;
      case 'RadixSort': return RADIXSORT_CODE;
      case 'BubbleSort': return BUBBLESORT_CODE;
      default: return DIJKSTRA_CODE;
    }
  };

  const codeLines = getCodeLines();

  return (
    <div className="flex flex-col flex-shrink-0 rounded-2xl border border-white/15 glass-panel overflow-hidden mt-1">
      <CodePanelHeader isExpanded={isExpanded} onToggle={handleToggle} />

      {/* Code Viewer Body */}
      {isExpanded && (
        <div className="p-3 pb-3.5 flex flex-col gap-1 overflow-x-auto overscroll-x-contain font-sans ios-tabular text-xs leading-relaxed bg-black/20">
          {codeLines.map((line) => {
            const isActive = line.id === currentLine;
            return (
              <div
                key={line.id}
                className={cn(
                  "px-2.5 py-1 rounded-md transition-colors flex items-center gap-3 min-w-full w-max",
                  isActive
                    ? "bg-amber-500/20 text-amber-200 font-semibold border-l-2 border-amber-400 shadow-sm"
                    : "text-slate-300 hover:text-white hover:bg-white/10"
                )}
              >
                <span className={cn(
                  "text-[11px] w-5 text-right select-none flex-shrink-0",
                  isActive ? "text-amber-300" : "text-slate-300"
                )}>
                  {line.id}
                </span>
                <span className="whitespace-pre min-w-max">{line.text}</span>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
});
