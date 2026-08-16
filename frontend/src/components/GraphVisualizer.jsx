import React, { useMemo } from 'react';
import ForceGraph2D from 'react-force-graph-2d';

const TYPE_COLORS = {
  User: '#3b82f6',     // Blue
  Skill: '#10b981',    // Emerald Green
  Role: '#a855f7',     // Purple
  Course: '#f59e0b'    // Amber/Gold
};

export default function GraphVisualizer({ rawData }) {
  const graphData = useMemo(() => {
    if (!rawData || !rawData.length) {
      return { nodes: [], links: [] };
    }

    const nodesMap = new Map();
    const links = [];

    rawData.forEach((item) => {
      // Source Node
      if (item.source_id !== null && !nodesMap.has(item.source_id)) {
        nodesMap.set(item.source_id, {
          id: item.source_id,
          label: item.source_props?.name || item.source_props?.title || `Node ${item.source_id}`,
          type: item.source_type || 'Unknown'
        });
      }

      // Target Node
      if (item.target_id !== null && !nodesMap.has(item.target_id)) {
        nodesMap.set(item.target_id, {
          id: item.target_id,
          label: item.target_props?.name || item.target_props?.title || `Node ${item.target_id}`,
          type: item.target_type || 'Unknown'
        });
      }

      // Edge
      if (item.source_id !== null && item.target_id !== null && item.rel_type) {
        links.push({
          source: item.source_id,
          target: item.target_id,
          label: item.rel_type
        });
      }
    });

    return {
      nodes: Array.from(nodesMap.values()),
      links
    };
  }, [rawData]);

  return (
    <div className="w-full h-[500px] bg-slate-900 rounded-xl border border-slate-800 overflow-hidden relative">
      <div className="absolute top-4 left-4 z-10 bg-slate-950/80 backdrop-blur border border-slate-800 p-3 rounded-lg flex gap-4 text-xs">
        <span className="flex items-center gap-1.5"><span className="w-3 h-3 rounded-full bg-blue-500 inline-block"></span> User</span>
        <span className="flex items-center gap-1.5"><span className="w-3 h-3 rounded-full bg-emerald-500 inline-block"></span> Skill</span>
        <span className="flex items-center gap-1.5"><span className="w-3 h-3 rounded-full bg-purple-500 inline-block"></span> Role</span>
        <span className="flex items-center gap-1.5"><span className="w-3 h-3 rounded-full bg-amber-500 inline-block"></span> Course</span>
      </div>

      {graphData.nodes.length === 0 ? (
        <div className="flex h-full items-center justify-center text-slate-500">
          No graph data available to visualize.
        </div>
      ) : (
        <ForceGraph2D
          graphData={graphData}
          nodeAutoColorBy="type"
          nodeCanvasObject={(node, ctx, globalScale) => {
            const label = node.label;
            const fontSize = 12 / globalScale;
            ctx.font = `${fontSize}px Sans-Serif`;
            
            // Draw circle
            ctx.beginPath();
            ctx.arc(node.x, node.y, 6, 0, 2 * Math.PI, false);
            ctx.fillStyle = TYPE_COLORS[node.type] || '#94a3b8';
            ctx.fill();

            // Draw text label
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillStyle = '#f8fafc';
            ctx.fillText(label, node.x, node.y + 10);
          }}
          linkColor={() => '#334155'}
          linkDirectionalArrowLength={3.5}
          linkDirectionalArrowRelPos={1}
        />
      )}
    </div>
  );
}