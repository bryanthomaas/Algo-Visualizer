import React, { useMemo, useState } from 'react';
import { Plus, Sliders } from 'lucide-react';
import { Button, Input, Slider } from 'glisse';
import { GRAPH_PRESETS, TREE_PRESETS, buildBSTFromValues } from '../../core/graphs/presets';
import type { GraphNode, GraphEdge, TreeNode } from '../../core/graphs/types';
import { CustomDropdown } from '../CustomDropdown';

const GRAPH_PRESET_NAMES = GRAPH_PRESETS.map(p => p.name);
const TREE_PRESET_NAMES = TREE_PRESETS.map(p => p.name);
const ICON_PLUS = <Plus className="w-3.5 h-3.5" />;

interface GraphCustomizerProps {
  mode: 'graph' | 'tree';
  nodeIds: string[];
  onSetGraph: (nodes: GraphNode[], edges: GraphEdge[]) => void;
  onAddNode: (node: GraphNode) => void;
  onAddEdge: (source: string, target: string, weight: number) => void;
  onSetTree: (root: TreeNode | null) => void;
  onInsertTreeNode?: (value: number) => void;
  disabled?: boolean;
}

export const GraphCustomizer: React.FC<GraphCustomizerProps> = React.memo(({
  mode,
  nodeIds,
  onSetGraph,
  onAddNode,
  onAddEdge,
  onSetTree,
  onInsertTreeNode,
  disabled = false
}) => {
  const [selectedGraphPreset, setSelectedGraphPreset] = useState<string>(GRAPH_PRESETS[0].name);
  const [selectedTreePreset, setSelectedTreePreset] = useState<string>(TREE_PRESETS[0].name);

  const [newNodeLabel, setNewNodeLabel] = useState<string>('H');
  const [edgeSource, setEdgeSource] = useState<string>(nodeIds[0] || 'A');
  const [edgeTarget, setEdgeTarget] = useState<string>(nodeIds[1] || 'B');
  const [edgeWeight, setEdgeWeight] = useState<number>(5);

  const [treeArrayInput, setTreeArrayInput] = useState<string>('20, 10, 30, 5, 15, 25, 35');
  const [insertValInput, setInsertValInput] = useState<string>('18');

  const edgeSourceOptions = useMemo(
    () => nodeIds.map((id) => ({ value: id, label: 'From: ' + id })),
    [nodeIds]
  );
  const edgeTargetOptions = useMemo(
    () => nodeIds.map((id) => ({ value: id, label: 'To: ' + id })),
    [nodeIds]
  );

  const handleGraphPresetChange = (name: string) => {
    setSelectedGraphPreset(name);
    const preset = GRAPH_PRESETS.find(p => p.name === name);
    if (preset) {
      onSetGraph(
        preset.nodes.map(n => ({ ...n })),
        preset.edges.map(e => ({ ...e }))
      );
    }
  };

  const handleTreePresetChange = (name: string) => {
    setSelectedTreePreset(name);
    const preset = TREE_PRESETS.find(p => p.name === name);
    if (preset) {
      const root = buildBSTFromValues(preset.values);
      onSetTree(root);
      setTreeArrayInput(preset.values.join(', '));
    }
  };

  const effectiveSource = nodeIds.includes(edgeSource) ? edgeSource : (nodeIds[0] ?? '');
  const effectiveTarget = nodeIds.includes(edgeTarget) ? edgeTarget : (nodeIds[1] ?? nodeIds[0] ?? '');

  const handleAddNode = () => {
    const label = newNodeLabel.trim().toUpperCase();
    if (!label || nodeIds.includes(label)) return;

    const randomX = Math.floor(Math.random() * 340) + 120;
    const randomY = Math.floor(Math.random() * 260) + 100;

    const newNode: GraphNode = {
      id: label,
      label,
      x: randomX,
      y: randomY
    };

    onAddNode(newNode);
    const nextCharCode = label.charCodeAt(0) + 1;
    if (nextCharCode <= 90) {
      setNewNodeLabel(String.fromCharCode(nextCharCode));
    }
  };

  const handleAddEdge = () => {
    if (!effectiveSource || !effectiveTarget || effectiveSource === effectiveTarget) return;
    onAddEdge(effectiveSource, effectiveTarget, edgeWeight);
  };

  const handleBuildTree = () => {
    const vals = treeArrayInput
      .split(',')
      .map(s => parseInt(s.trim()))
      .filter(n => !isNaN(n));

    if (vals.length > 0) {
      const root = buildBSTFromValues(vals);
      onSetTree(root);
    }
  };

  const handleInsertKey = () => {
    const val = parseInt(insertValInput.trim());
    if (!isNaN(val) && onInsertTreeNode) {
      onInsertTreeNode(val);
      setInsertValInput('');
    }
  };

  return (
    <div className="space-y-3 pt-3 border-t border-white/12 text-xs">
      <div className="flex items-center gap-1.5 text-slate-300 font-semibold uppercase tracking-wider">
        <Sliders className="w-3.5 h-3.5" />
        <span>Graph Customizer</span>
      </div>

      {mode === 'graph' ? (
        <div className="space-y-3">
          <div>
            <label className="text-xs text-slate-300 mb-1 block">
              Preset Layout
            </label>
            <CustomDropdown
              options={GRAPH_PRESET_NAMES}
              value={selectedGraphPreset}
              onChange={handleGraphPresetChange}
              disabled={disabled}
              aria-label="Preset Layout"
            />
          </div>

          {/* Add Node */}
          <div className="p-2.5 rounded-lg glass-panel space-y-2">
            <span className="text-xs text-slate-200 font-semibold block">
              Add Node
            </span>
            <div className="flex gap-2 items-center">
              <Input
                value={newNodeLabel}
                disabled={disabled}
                onValueChange={(val) => setNewNodeLabel(val.toUpperCase())}
                placeholder="ID"
                aria-label="New node ID"
                className="input-w-16 text-center font-mono font-bold text-slate-100 uppercase"
              />
              <Button
                variant="glass"
                onClick={handleAddNode}
                disabled={disabled || !newNodeLabel}
                icon={ICON_PLUS}
                className="flex-1 btn-compact-xs font-semibold"
              >
                Add Node
              </Button>
            </div>
          </div>

          {/* Add Edge */}
          <div className="p-2.5 rounded-lg glass-panel space-y-2">
            <span className="text-xs text-slate-200 font-semibold block">
              Add Weighted Edge
            </span>
            <div className="grid grid-cols-2 gap-1.5">
              <CustomDropdown
                options={edgeSourceOptions}
                value={effectiveSource}
                onChange={setEdgeSource}
                disabled={disabled || nodeIds.length === 0}
                aria-label="Edge source node"
                className="px-2.5 py-1.5 text-xs"
              />

              <CustomDropdown
                options={edgeTargetOptions}
                value={effectiveTarget}
                onChange={setEdgeTarget}
                disabled={disabled || nodeIds.length === 0}
                aria-label="Edge target node"
                className="px-2.5 py-1.5 text-xs"
              />
            </div>

            <div className="flex items-center gap-2 pt-1">
              <span className="text-xs font-mono text-slate-300 w-16">Weight: {edgeWeight}</span>
              <Slider
                min={1}
                max={25}
                value={edgeWeight}
                disabled={disabled}
                onValueChange={setEdgeWeight}
                aria-label="Edge weight"
                className="flex-1"
              />
            </div>

            <Button
              variant="glass"
              onClick={handleAddEdge}
              disabled={disabled || !effectiveSource || !effectiveTarget || effectiveSource === effectiveTarget}
              className="w-full btn-compact-xs font-semibold mt-1"
            >
              Connect Edge
            </Button>
          </div>
        </div>
      ) : (
        <div className="space-y-3">
          <div>
            <label className="text-xs text-slate-300 mb-1 block">
              Tree Preset
            </label>
            <CustomDropdown
              options={TREE_PRESET_NAMES}
              value={selectedTreePreset}
              onChange={handleTreePresetChange}
              disabled={disabled}
              aria-label="Tree Preset"
            />
          </div>

          <div className="p-2.5 rounded-lg glass-panel space-y-2">
            <span className="text-xs text-slate-200 font-semibold block">
              Build from Values
            </span>
            <Input
              value={treeArrayInput}
              disabled={disabled}
              onValueChange={setTreeArrayInput}
              placeholder="e.g. 20, 10, 30, 5, 15"
              aria-label="Tree values"
              className="w-full font-mono text-xs"
            />
            <Button
              variant="glass"
              onClick={handleBuildTree}
              disabled={disabled || !treeArrayInput.trim()}
              className="w-full btn-compact-xs font-semibold"
            >
              Build Tree
            </Button>
          </div>

          <div className="p-2.5 rounded-lg glass-panel space-y-2">
            <span className="text-xs text-slate-200 font-semibold block">
              Insert Single Key
            </span>
            <div className="flex gap-2 items-center">
              <Input
                value={insertValInput}
                disabled={disabled}
                onValueChange={setInsertValInput}
                placeholder="Key"
                aria-label="Insert key"
                className="input-w-20 font-mono text-xs text-center"
              />
              <Button
                variant="glass"
                onClick={handleInsertKey}
                disabled={disabled || !insertValInput}
                icon={ICON_PLUS}
                className="flex-1 btn-compact-xs font-semibold"
              >
                Insert
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
});
