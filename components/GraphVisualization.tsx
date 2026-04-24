'use client';

import { useEffect, useMemo } from 'react';
import ReactFlow, {
  Node,
  Edge,
  Controls,
  Background,
  Handle,
  Position,
  useNodesState,
  useEdgesState,
  NodeTypes,
} from 'reactflow';
import 'reactflow/dist/style.css';
import { AlertCircle } from 'lucide-react';

interface GraphVisualizationProps {
  edges: Array<{ u: string; v: string }>;
  cycles: string[][];
  treeNodes: string[];
  depth: Record<string, number>;
  multiParentNodes: string[];
}

const CustomNode = ({
  data,
}: {
  data: {
    label: string;
    isCycle?: boolean;
    isMultiParent?: boolean;
    depth?: number;
  };
}) => {
  const isCycle = data.isCycle;
  const isMultiParent = data.isMultiParent;
  const hasWarning = isCycle || isMultiParent;

  return (
    <div
      className={`relative px-4 py-2 rounded-lg font-semibold text-sm min-w-[60px] text-center transition-all border-2 ${
        isCycle
          ? 'bg-red-500/20 border-red-500 text-red-300'
          : isMultiParent
            ? 'bg-yellow-500/20 border-yellow-500 text-yellow-300'
            : 'bg-gradient-to-br from-cyan-500/20 to-blue-500/20 border-cyan-500/50 text-cyan-300'
      }`}
    >
      <Handle id="target" type="target" position={Position.Top} className="!w-2 !h-2 !border-0 !bg-cyan-300" />
      <div className="flex items-center gap-1 justify-center">
        {hasWarning && <AlertCircle className="w-3 h-3" />}
        {data.label}
      </div>
      {data.depth !== undefined && data.depth >= 0 && (
        <div className="text-xs text-slate-400 mt-1">d:{data.depth}</div>
      )}
      <Handle id="source" type="source" position={Position.Bottom} className="!w-2 !h-2 !border-0 !bg-cyan-300" />
    </div>
  );
};

const nodeTypes: NodeTypes = {
  custom: CustomNode as any,
};

export function GraphVisualization({
  edges,
  cycles,
  treeNodes,
  depth,
  multiParentNodes,
}: GraphVisualizationProps) {
  // Calculate hierarchical layout based on depth
  const calculateLayout = (nodes: string[], depthMap: Record<string, number>) => {
    const depthMap_: Record<number, string[]> = {};

    nodes.forEach((node) => {
      const d = depthMap[node] ?? -1;
      if (!depthMap_[d]) depthMap_[d] = [];
      depthMap_[d].push(node);
    });

    const layout: Record<string, { x: number; y: number }> = {};
    const depthLevels = Object.keys(depthMap_)
      .map(Number)
      .sort((a, b) => a - b);

    depthLevels.forEach((d) => {
      const nodesAtLevel = depthMap_[d];
      nodesAtLevel.forEach((node, idx) => {
        const totalAtLevel = nodesAtLevel.length;
        const spacing = 150;
        const xOffset = (idx - (totalAtLevel - 1) / 2) * spacing;
        layout[node] = {
          x: xOffset,
          y: d >= 0 ? d * 150 : 300,
        };
      });
    });

    return layout;
  };

  // Create nodes
  const nodes: Node[] = useMemo(() => {
    const cycleNodeSet = new Set<string>();
    cycles.forEach((cycle) => {
      cycle.forEach((node) => cycleNodeSet.add(node));
    });

    const multiParentSet = new Set(multiParentNodes);
    const layout = calculateLayout(treeNodes, depth);

    return treeNodes.map((node) => ({
      id: node,
      data: {
        label: node,
        isCycle: cycleNodeSet.has(node),
        isMultiParent: multiParentSet.has(node),
        depth: depth[node],
      },
      position: layout[node],
      type: 'custom',
    }));
  }, [treeNodes, cycles, multiParentNodes, depth]);

  // Create flow edges
  const flowEdges: Edge[] = useMemo(() => {
    const cycleNodeSet = new Set<string>();
    cycles.forEach((cycle) => {
      cycle.forEach((node) => cycleNodeSet.add(node));
    });

    return edges.map((edge, idx) => {
      const isCycleEdge =
        cycleNodeSet.has(edge.u) && cycleNodeSet.has(edge.v);

      return {
        id: `${edge.u}-${edge.v}-${idx}`,
        source: edge.u,
        target: edge.v,
        sourceHandle: 'source',
        targetHandle: 'target',
        animated: isCycleEdge,
        style: {
          stroke: isCycleEdge ? '#ef4444' : '#06b6d4',
          strokeWidth: isCycleEdge ? 2.5 : 2,
        },
      };
    });
  }, [edges, cycles]);

  const [nodes_, setNodes] = useNodesState(nodes);
  const [edges_, setEdges] = useEdgesState(flowEdges);

  // Keep nodes and edges in sync with props
  useEffect(() => {
    setNodes(nodes);
  }, [nodes, setNodes]);

  useEffect(() => {
    setEdges(flowEdges);
  }, [flowEdges, setEdges]);

  if (treeNodes.length === 0) {
    return (
      <div className="w-full h-[600px] flex items-center justify-center bg-slate-900 border border-slate-700 rounded-lg">
        <div className="text-center">
          <AlertCircle className="w-12 h-12 text-slate-500 mx-auto mb-3" />
          <p className="text-slate-400">No valid nodes to visualize</p>
        </div>
      </div>
    );
  }

  return (
    <div className="graph-surface w-full h-[600px] rounded-lg overflow-hidden border border-cyan-300/15">
      <ReactFlow
        nodes={nodes_}
        edges={edges_}
        nodeTypes={nodeTypes}
        style={{ width: '100%', height: '100%' }}
        proOptions={{ hideAttribution: true }}
      >
        <Background color="#334155" gap={16} />
        <Controls />
      </ReactFlow>
    </div>
  );
}
