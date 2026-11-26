import React from 'react';
import type { GraphNode, GraphEdge } from '../../core/graphs/types';

interface TreeCanvasProps {
  nodes: GraphNode[];
  edges: GraphEdge[];
}

export const TreeCanvas: React.FC<TreeCanvasProps> = React.memo(({ nodes, edges }) => {
  const nodeMap = React.useMemo(() => new Map(nodes.map(n => [n.id, n])), [nodes]);
  const viewBoxHeight = React.useMemo(() => {
    const maxY = nodes.reduce((max, n) => Math.max(max, n.y), 0);
    return Math.max(460, maxY + 70);
  }, [nodes]);

  return (
    <div className="w-full h-full flex items-center justify-center relative select-none">
      <svg viewBox={`0 0 580 ${viewBoxHeight}`} className="w-full h-full max-h-[560px]">
        <defs>
          <radialGradient id="tree-node-sheen" cx="35%" cy="30%" r="70%">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="0.8" />
            <stop offset="60%" stopColor="#ffffff" stopOpacity="0.1" />
            <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* Tree Edges */}
        {edges.map((edge) => {
          const source = nodeMap.get(edge.source);
          const target = nodeMap.get(edge.target);
          if (!source || !target) return null;

          return (
            <g key={edge.id}>
              <line
                x1={source.x}
                y1={source.y}
                x2={target.x}
                y2={target.y}
                stroke="rgba(226, 232, 240, 0.52)"
                strokeWidth={2}
              />
            </g>
          );
        })}

        {/* Tree Nodes */}
        {nodes.map((node) => {
          let fillColor = 'rgba(15, 23, 42, 0.68)';
          let strokeColor = 'rgba(255, 255, 255, 0.35)';
          let textColor = '#f8fafc';

          if (node.isVisited) {
            fillColor = 'rgba(14, 165, 233, 0.36)';
            strokeColor = '#38bdf8';
            textColor = '#e0f2fe';
          }
          if (node.isTarget) {
            fillColor = 'rgba(245, 158, 11, 0.36)';
            strokeColor = '#fbbf24';
            textColor = '#fef3c7';
          }
          if (node.isActive) {
            fillColor = 'rgba(251, 191, 36, 0.45)';
            strokeColor = '#fde047';
            textColor = '#fef9c3';
          }

          return (
            <g key={node.id}>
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
                fill="url(#tree-node-sheen)"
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
