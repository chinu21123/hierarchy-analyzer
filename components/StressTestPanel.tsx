'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Zap } from 'lucide-react';

interface StressTestPanelProps {
  onGenerateGraph: (edges: Array<{ u: string; v: string }>) => void;
  onAnalyze: (edges: Array<{ u: string; v: string }>) => Promise<void>;
  isLoading: boolean;
}

export function StressTestPanel({
  onGenerateGraph,
  onAnalyze,
  isLoading,
}: StressTestPanelProps) {
  const [nodeCount, setNodeCount] = useState(20);

  const generateRandomGraph = (nodes: number) => {
    const edges: Array<{ u: string; v: string }> = [];
    const nodeIds = Array.from({ length: nodes }, (_, i) => `N${i}`);

    // Create a base tree structure
    for (let i = 1; i < nodeIds.length; i++) {
      const parent = nodeIds[Math.floor(Math.random() * i)];
      edges.push({ u: parent, v: nodeIds[i] });
    }

    // Add some cycles for variety
    const cycleCount = Math.floor(Math.random() * 3);
    for (let i = 0; i < cycleCount; i++) {
      const from = nodeIds[Math.floor(Math.random() * nodeIds.length)];
      const to = nodeIds[Math.floor(Math.random() * nodeIds.length)];
      if (from !== to) {
        edges.push({ u: from, v: to });
      }
    }

    return edges;
  };

  const handleStressTest = async () => {
    const edges = generateRandomGraph(nodeCount);
    onGenerateGraph(edges);
    // Automatically trigger analysis after generating graph
    await onAnalyze(edges);
  };

  return (
    <div className="space-y-3">
      <div>
        <div className="flex items-center justify-between mb-2">
          <label className="text-xs font-bold text-cyan-300">STRESS TEST</label>
          <span className="text-xs font-semibold text-cyan-400">{nodeCount} Nodes</span>
        </div>
        <input
          type="range"
          min="5"
          max="100"
          value={nodeCount}
          onChange={(e) => setNodeCount(parseInt(e.target.value))}
          className="w-full h-2 bg-slate-700 rounded-lg appearance-none cursor-pointer"
        />
        <div className="flex justify-between text-xs text-slate-500 mt-1">
          <span>5</span>
          <span>100</span>
        </div>
      </div>

      <Button
        onClick={handleStressTest}
        disabled={isLoading}
        className="w-full bg-purple-600 hover:bg-purple-500 text-white font-bold py-2 rounded flex items-center justify-center gap-2 disabled:opacity-50 text-sm"
      >
        <Zap className="w-4 h-4" />
        {isLoading ? 'Analyzing...' : 'Generate'}
      </Button>
    </div>
  );
}
