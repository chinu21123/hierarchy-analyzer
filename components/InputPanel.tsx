'use client';

import { useState, useCallback } from 'react';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Zap, Copy, Check, Sparkles } from 'lucide-react';
import { StressTestPanel } from './StressTestPanel';

interface InputPanelProps {
  onAnalyze: (edges: Array<{ u: string; v: string }>) => Promise<void>;
  isLoading: boolean;
}

const SAMPLE_DATASETS = {
  tree: [
    { u: 'A', v: 'B' },
    { u: 'A', v: 'C' },
    { u: 'B', v: 'D' },
    { u: 'B', v: 'E' },
  ],
  cycle: [
    { u: 'A', v: 'B' },
    { u: 'B', v: 'C' },
    { u: 'C', v: 'A' },
  ],
  complex: [
    { u: '1', v: '2' },
    { u: '1', v: '3' },
    { u: '2', v: '4' },
    { u: '2', v: '5' },
    { u: '3', v: '6' },
    { u: '4', v: '7' },
    { u: '2', v: '2' },
    { u: '5', v: '6' },
  ],
};

export function InputPanel({ onAnalyze, isLoading }: InputPanelProps) {
  const [input, setInput] = useState('');
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const parseInput = useCallback((text: string) => {
    try {
      const parsed = JSON.parse(text);
      if (!Array.isArray(parsed)) {
        throw new Error('Input must be an array of edges');
      }
      return parsed;
    } catch (err) {
      throw new Error(
        err instanceof Error ? err.message : 'Invalid JSON format'
      );
    }
  }, []);

  const handleAnalyze = useCallback(async () => {
    try {
      if (!input.trim()) {
        setError('Please enter graph edges');
        return;
      }
      setError(null);
      const edges = parseInput(input);
      if (!Array.isArray(edges) || edges.length === 0) {
        setError('Edges must be a non-empty array');
        return;
      }
      await onAnalyze(edges);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Invalid input');
    }
  }, [input, parseInput, onAnalyze]);

  const handleSampleDataset = useCallback(
    async (dataset: (typeof SAMPLE_DATASETS)[keyof typeof SAMPLE_DATASETS]) => {
      const formatted = JSON.stringify(dataset, null, 2);
      setInput(formatted);
      setError(null);
      await onAnalyze(dataset);
    },
    [onAnalyze]
  );

  const handleCopy = useCallback(() => {
    navigator.clipboard.writeText(input);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }, [input]);

  return (
    <div className="flex flex-col h-full overflow-hidden bg-slate-900">
      {/* Header */}
      <div className="border-b border-cyan-300/15 bg-slate-800/80 px-5 py-4 backdrop-blur-sm">
        <div className="flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-cyan-400" />
          <h2 className="text-lg font-bold text-cyan-300">Graph Input</h2>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex flex-1 flex-col gap-3 overflow-hidden p-5">
        {/* Editor */}
        <textarea
          value={input}
          onChange={(e) => {
            setInput(e.target.value);
            setError(null);
          }}
          placeholder='[{"u": "A", "v": "B"}]'
          className="flex-1 resize-none rounded-xl border border-cyan-300/20 bg-slate-950/95 p-3 text-xs text-slate-100 font-mono md:text-sm focus:border-cyan-300/40 focus:outline-none focus:ring-2 focus:ring-cyan-300/15"
        />

        {error && (
          <div className="bg-red-900/50 border border-red-500 rounded px-3 py-2 text-red-300 text-xs">
            {error}
          </div>
        )}
      </div>

      {/* Controls Section */}
      <div className="space-y-3 border-t border-cyan-300/15 bg-slate-800/35 px-5 py-4">
        {/* Stress Test */}
        <StressTestPanel
          onGenerateGraph={(edges) => {
            setInput(JSON.stringify(edges, null, 2));
            setError(null);
          }}
          onAnalyze={async (edges) => {
            try {
              setError(null);
              await onAnalyze(edges);
            } catch (err) {
              setError(err instanceof Error ? err.message : 'Analysis failed');
            }
          }}
          isLoading={isLoading}
        />

        {/* Quick Actions Row */}
        <div className="grid grid-cols-3 gap-2">
          {Object.entries(SAMPLE_DATASETS).map(([name]) => (
            <button
              key={name}
              onClick={() => handleSampleDataset(SAMPLE_DATASETS[name as keyof typeof SAMPLE_DATASETS])}
              disabled={isLoading}
              className="h-10 rounded-lg border border-cyan-300/15 bg-cyan-500/85 px-2 text-xs font-semibold uppercase tracking-wide text-white transition-all duration-200 hover:bg-cyan-400 hover:shadow-[0_0_14px_rgba(6,182,212,0.2)] disabled:opacity-50"
            >
              {name}
            </button>
          ))}
        </div>

        {/* Action Buttons */}
        <div className="space-y-2">
          <Button
            onClick={handleAnalyze}
            disabled={!input.trim() || isLoading}
            className="h-10 w-full rounded-lg border border-cyan-300/20 bg-cyan-500/90 text-sm font-semibold text-white transition-all duration-200 hover:bg-cyan-400 hover:shadow-[0_0_14px_rgba(6,182,212,0.25)] disabled:opacity-50"
          >
            <Zap className="w-4 h-4" />
            {isLoading ? 'Analyzing...' : 'Analyze'}
          </Button>

          <button
            onClick={handleCopy}
            disabled={!input.trim()}
            className="flex h-10 w-full items-center justify-center gap-2 rounded-lg border border-cyan-300/20 bg-slate-700/80 px-3 text-xs font-semibold text-cyan-200 transition-all duration-200 hover:bg-slate-700 hover:shadow-[0_0_10px_rgba(6,182,212,0.14)] disabled:opacity-50"
          >
            {copied ? (
              <>
                <Check className="w-3 h-3" />
                Copied!
              </>
            ) : (
              <>
                <Copy className="w-3 h-3" />
                Copy
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
