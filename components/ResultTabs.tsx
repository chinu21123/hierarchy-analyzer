'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Copy, Check } from 'lucide-react';
import { GraphVisualization } from './GraphVisualization';
import { AnalyticsDashboard } from './AnalyticsDashboard';

interface AnalysisResult {
  is_tree: boolean;
  cycles: string[][];
  tree_edges: Array<{ u: string; v: string }>;
  tree_nodes: string[];
  depth: Record<string, number>;
  invalid_edges: {
    duplicate: Array<{ u: string; v: string }>;
    self_loop: Array<{ u: string; v: string }>;
    invalid_node: Array<{ u: string; v: string }>;
  };
  multi_parent_nodes: string[];
  error: string | null;
}

interface ResultTabsProps {
  result: AnalysisResult | null;
  responseTime: number;
}

type TabType = 'visualization' | 'json' | 'analytics';

export function ResultTabs({ result, responseTime }: ResultTabsProps) {
  const [activeTab, setActiveTab] = useState<TabType>('visualization');
  const [copied, setCopied] = useState(false);

  const handleCopyJSON = () => {
    if (result) {
      navigator.clipboard.writeText(JSON.stringify(result, null, 2));
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const calculateDepthStats = (depth: Record<string, number>) => {
    let maxDepth = -1;
    let roots = 0;

    Object.values(depth).forEach((d) => {
      if (d === 0) roots++;
      if (d > maxDepth) maxDepth = d;
    });

    return { max: maxDepth, roots };
  };

  if (!result) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-center">
          <div className="w-10 h-10 border-3 border-cyan-500 border-t-transparent rounded-full animate-spin mx-auto mb-3" />
          <p className="text-cyan-300 font-semibold">Awaiting analysis...</p>
        </div>
      </div>
    );
  }

  const depthStats = calculateDepthStats(result.depth);
  const metricItems = [
    { label: 'Nodes', value: result.tree_nodes.length },
    { label: 'Cycles', value: result.cycles.length },
    { label: 'Depth', value: depthStats.max >= 0 ? depthStats.max : '-' },
    { label: 'Latency', value: `${responseTime}ms` },
  ];

  const getValueClass = (value: string) => {
    const trimmed = value.trim();
    if (trimmed === 'true' || trimmed === 'false') return 'text-purple-300';
    if (trimmed === 'null') return 'text-slate-400';
    if (/^-?\d+(\.\d+)?[,]?$/.test(trimmed)) return 'text-cyan-300';
    if (trimmed.startsWith('"')) return 'text-emerald-300';
    return 'text-slate-300';
  };

  const renderJsonLine = (line: string, index: number) => {
    const keyMatch = line.match(/^(\s*)"([^"]+)":\s*(.*)$/);
    if (!keyMatch) {
      return (
        <div key={index} className="text-slate-400">
          {line}
        </div>
      );
    }

    const [, indent, key, value] = keyMatch;
    return (
      <div key={index}>
        <span className="text-slate-500">{indent}</span>
        <span className="text-blue-300">"{key}"</span>
        <span className="text-slate-400">: </span>
        <span className={getValueClass(value)}>{value}</span>
      </div>
    );
  };

  return (
    <div className="flex flex-col h-full overflow-hidden bg-slate-900">
      {/* Tab Navigation */}
      <div className="relative z-20 border-b border-cyan-300/15 bg-slate-900/95 px-4 pb-3 pt-5 backdrop-blur-sm">
        <div className="mb-3 flex flex-wrap gap-2">
          {metricItems.map((item) => (
            <span
              key={item.label}
              className="rounded-full border border-cyan-300/15 bg-slate-800/70 px-3 py-1 text-[11px] font-medium tracking-wide text-slate-200"
            >
              <span className="text-slate-400">{item.label}:</span>{' '}
              <span className="text-cyan-200">{item.value}</span>
            </span>
          ))}
        </div>

        <div className="flex gap-2">
          {(['visualization', 'json', 'analytics'] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`rounded-full px-4 py-2.5 text-xs font-semibold uppercase tracking-[0.2em] transition-all duration-200 border ${
                activeTab === tab
                  ? 'border-cyan-300/35 bg-cyan-400/10 text-cyan-200 shadow-[0_0_14px_rgba(6,182,212,0.12)]'
                  : 'border-transparent bg-slate-800/50 text-slate-400 hover:border-cyan-300/20 hover:bg-slate-800 hover:text-slate-200'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      {/* Tab Content */}
      <div className="relative z-10 flex-1 overflow-auto p-5 pt-4">
        {activeTab === 'visualization' && (
          <div className="h-full rounded-xl overflow-hidden bg-slate-950/90 ring-1 ring-cyan-400/10">
            <GraphVisualization
              edges={result.tree_edges}
              cycles={result.cycles}
              treeNodes={result.tree_nodes}
              depth={result.depth}
              multiParentNodes={result.multi_parent_nodes}
            />
          </div>
        )}

        {activeTab === 'json' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-cyan-100">API Response</h3>
              <button
                onClick={handleCopyJSON}
                className="flex h-10 items-center gap-2 rounded-full border border-cyan-300/20 bg-cyan-400/10 px-4 text-sm font-semibold text-cyan-100 transition-all duration-200 hover:bg-cyan-400/18 hover:shadow-[0_0_16px_rgba(6,182,212,0.2)]"
              >
                {copied ? (
                  <>
                    <Check className="w-4 h-4" />
                    Copied!
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4" />
                    Copy
                  </>
                )}
              </button>
            </div>

            <div className="overflow-hidden rounded-xl border border-cyan-300/15 bg-slate-950/90 ring-1 ring-white/5">
              <div className="border-b border-cyan-300/10 bg-slate-900/80 px-4 py-2 text-[11px] uppercase tracking-[0.2em] text-slate-400">
                application/json
              </div>
              <pre className="max-h-[500px] overflow-auto p-4 text-[12px] leading-6 font-mono">
                {JSON.stringify(result, null, 2)
                  .split('\n')
                  .map((line, index) => renderJsonLine(line, index))}
              </pre>
            </div>
          </div>
        )}

        {activeTab === 'analytics' && (
          <AnalyticsDashboard
            isTree={result.is_tree}
            cycleCount={result.cycles.length}
            nodeCount={result.tree_nodes.length}
            edgeCount={result.tree_edges.length}
            depthStats={depthStats}
            invalidEdges={{
              duplicate: result.invalid_edges.duplicate.length,
              self_loop: result.invalid_edges.self_loop.length,
              invalid_node: result.invalid_edges.invalid_node.length,
            }}
            multiParentCount={result.multi_parent_nodes.length}
            responseTime={responseTime}
          />
        )}
      </div>
    </div>
  );
}
