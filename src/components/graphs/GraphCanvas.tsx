import React, { useRef } from 'react';
import type { GraphNode, GraphEdge } from '../../core/graphs/types';

interface GraphCanvasProps {
  nodes: GraphNode[];
  edges: GraphEdge[];
  onNodeDrag?: (nodeId: string, newX: number, newY: number) => void;
  isInteractive?: boolean;
}

export const GraphCanvas: React.FC<GraphCanvasProps> = React.memo(({
  nodes,
  edges,
  onNodeDrag,
  isInteractive = true
}) => {
  const draggingNodeRef = useRef<string | null>(null);
  const activePointerIdRef = useRef<number | null>(null);
  const svgRef = useRef<SVGSVGElement | null>(null);

  const nodeMap = React.useMemo(() => new Map(nodes.map(n => [n.id, n])), [nodes]);

  const handlePointerDown = (nodeId: string, e: React.PointerEvent<SVGGElement>) => {
    if (!isInteractive) return;
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    e.stopPropagation();
    e.preventDefault();
    draggingNodeRef.current = nodeId;
    activePointerIdRef.current = e.pointerId;
    try {
      svgRef.current?.setPointerCapture?.(e.pointerId);
    } catch {
      // Ignore synthetic pointer events without an active pointer
    }
  };

  const handlePointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    if (!draggingNodeRef.current || !svgRef.current || !onNodeDrag) return;
    if (activePointerIdRef.current !== null && e.pointerId !== activePointerIdRef.current) return;

    const svg = svgRef.current;
    const ctm = svg.getScreenCTM();
    let svgX: number;
    let svgY: number;

    if (ctm) {
      const pt = svg.createSVGPoint();
      pt.x = e.clientX;
      pt.y = e.clientY;
      const transformed = pt.matrixTransform(ctm.inverse());
      svgX = transformed.x;
      svgY = transformed.y;
    } else {
      const rect = svg.getBoundingClientRect();
      svgX = ((e.clientX - rect.left) * 580) / rect.width;
      svgY = ((e.clientY - rect.top) * 460) / rect.height;
    }

    const newX = Math.round(Math.max(30, Math.min(550, svgX)));
    const newY = Math.round(Math.max(30, Math.min(430, svgY)));

    onNodeDrag(draggingNodeRef.current, newX, newY);
  };

  const handlePointerUp = (e: React.PointerEvent<SVGSVGElement>) => {
    try {
      if (svgRef.current?.hasPointerCapture?.(e.pointerId)) {
        svgRef.current.releasePointerCapture(e.pointerId);
      }
    } catch {
      // Ignore synthetic pointer events
    }
    draggingNodeRef.current = null;
    activePointerIdRef.current = null;
  };

  return (
    <div className="w-full h-full flex items-center justify-center relative select-none">
      <svg
        ref={svgRef}
        viewBox="0 0 580 460"
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        onLostPointerCapture={handlePointerUp}
        style={{ touchAction: 'none' }}
        className="w-full h-full max-h-[560px] touch-none"
      >
        <defs>
          <radialGradient id="node-sheen" cx="35%" cy="30%" r="70%">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="0.8" />
            <stop offset="60%" stopColor="#ffffff" stopOpacity="0.1" />
            <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* Render Edges */}
        {edges.map((edge) => {
          const sourceNode = nodeMap.get(edge.source);
          const targetNode = nodeMap.get(edge.target);
          if (!sourceNode || !targetNode) return null;

          let strokeColor = 'rgba(226, 232, 240, 0.52)';
          let strokeWidth = 2;
          let strokeDash = 'none';

          if (edge.isMST || edge.isShortestPath) {
            strokeColor = '#34d399'; // emerald-400
            strokeWidth = 3.5;
          } else if (edge.isEvaluating) {
            strokeColor = '#fbbf24'; // amber-400
            strokeWidth = 3;
            strokeDash = '6 4';
          }

          const midX = (sourceNode.x + targetNode.x) / 2;
          const midY = (sourceNode.y + targetNode.y) / 2;

          return (
            <g key={edge.id}>
              <line
                x1={sourceNode.x}
                y1={sourceNode.y}
                x2={targetNode.x}
                y2={targetNode.y}
                stroke={strokeColor}
                strokeWidth={strokeWidth}
                strokeDasharray={strokeDash}
              />
              {/* Edge Weight Bubble */}
              <circle
                cx={midX}
                cy={midY}
                r={11}
                fill="rgba(15, 23, 42, 0.85)"
                stroke={strokeColor}
                strokeWidth={1.5}
              />
              <text
                x={midX}
                y={midY + 4}
                textAnchor="middle"
                fill="#f8fafc"
                fontSize="11px"
                fontFamily='-apple-system, BlinkMacSystemFont, "Inter", "Segoe UI", Roboto, sans-serif'
                fontWeight="700"
              >
                {edge.weight}
              </text>
            </g>
          );
        })}

        {/* Render Nodes */}
        {nodes.map((node) => {
          let fillColor = 'rgba(15, 23, 42, 0.68)';
          let strokeColor = 'rgba(255, 255, 255, 0.35)';
          let textColor = '#f8fafc';

          if (node.isVisited) {
            fillColor = 'rgba(14, 165, 233, 0.36)';
            strokeColor = '#38bdf8';
            textColor = '#e0f2fe';
          }
          if (node.isPath) {
            fillColor = 'rgba(245, 158, 11, 0.36)';
            strokeColor = '#fbbf24';
            textColor = '#fef3c7';
          }
          if (node.isStart) {
            fillColor = 'rgba(16, 185, 129, 0.36)';
            strokeColor = '#34d399';
            textColor = '#d1fae5';
          }
          if (node.isTarget) {
            fillColor = 'rgba(244, 63, 94, 0.36)';
            strokeColor = '#fb7185';
            textColor = '#ffe4e6';
          }
          if (node.isActive) {
            fillColor = 'rgba(251, 191, 36, 0.45)';
            strokeColor = '#fde047';
            textColor = '#fef9c3';
          }

          return (
            <g
              key={node.id}
              onPointerDown={(e) => handlePointerDown(node.id, e)}
              style={{ touchAction: 'none' }}
              className="cursor-pointer touch-none"
            >
              <circle
                cx={node.x}
                cy={node.y}
                r={20}
                fill={fillColor}
                stroke={strokeColor}
                strokeWidth={2}
              />
              <circle
                cx={node.x}
                cy={node.y}
                r={20}
                fill="url(#node-sheen)"
                pointerEvents="none"
              />
              <text
                x={node.x}
                y={node.y + 4.5}
                textAnchor="middle"
                fill={textColor}
                fontSize="13px"
                fontFamily='-apple-system, BlinkMacSystemFont, "Inter", "Segoe UI", Roboto, sans-serif'
                fontWeight="700"
                className="select-none pointer-events-none"
              >
                {node.label}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
});
