'use client';

import { useState, useCallback, useRef, useMemo } from 'react';
import { motion } from 'framer-motion';
import { InputPanel } from '@/components/InputPanel';
import { ResultTabs } from '@/components/ResultTabs';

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

export default function Home() {
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [responseTime, setResponseTime] = useState(0);
  const startTimeRef = useRef<number>(0);
  const particles = useMemo(() => {
    return Array.from({ length: 50 }).map((_, index) => {
      const baseX = (index * 37) % 100;
      const baseY = (index * 53 + 17) % 100;
      const midX = (baseX + 23) % 100;
      const endX = (baseX + 57) % 100;
      const midY = (baseY + 31) % 100;
      const endY = (baseY + 71) % 100;
      const opacitySeed = (index * 29 + 11) % 100;
      const scaleSeed = (index * 19 + 7) % 100;

      return {
        x: `${baseX}%`,
        y: `${baseY}%`,
        opacity: 0.18 + (opacitySeed / 100) * 0.35,
        scale: 0.75 + (scaleSeed / 100) * 0.35,
        animateX: [`${baseX}%`, `${midX}%`, `${endX}%`],
        animateY: [`${baseY}%`, `${midY}%`, `${endY}%`],
        duration: 20 + (index % 20),
      };
    });
  }, []);

  const handleAnalyze = useCallback(
    async (edges?: Array<{ u: string; v: string }>) => {
      // If no edges provided, don't call API
      if (!edges || edges.length === 0) return;
      
      setIsLoading(true);
      startTimeRef.current = Date.now();

      try {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 2000);

        const response = await fetch('/api/bfhl', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ edges }),
          signal: controller.signal,
        });

        clearTimeout(timeoutId);

        if (!response.ok) {
          throw new Error(`API error: ${response.statusText}`);
        }

        const data = await response.json() as AnalysisResult;
        const elapsed = Date.now() - startTimeRef.current;
        setResponseTime(elapsed);
        setResult(data);
      } catch (error) {
        console.error('Analysis error:', error);
        setResult({
          is_tree: false,
          cycles: [],
          tree_edges: [],
          tree_nodes: [],
          depth: {},
          invalid_edges: {
            duplicate: [],
            self_loop: [],
            invalid_node: [],
          },
          multi_parent_nodes: [],
          error:
            error instanceof Error ? error.message : 'Network error occurred',
        });
      } finally {
        setIsLoading(false);
      }
    },
    []
  );

  return (
    <div className="relative w-full h-screen overflow-hidden bg-gradient-to-br from-slate-950 via-slate-900 to-black">
      {/* Premium Animated Background */}
      <div className="absolute inset-0 overflow-hidden">
        {/* Animated gradient orbs - stronger colors */}
        <motion.div
          className="absolute top-0 left-1/4 h-[420px] w-[420px] rounded-full bg-cyan-500/16 blur-3xl"
          animate={{
            y: [0, 150, 0],
            x: [0, 80, 0],
          }}
          transition={{
            duration: 20,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
        />
        <motion.div
          className="absolute bottom-0 right-1/4 h-[420px] w-[420px] rounded-full bg-purple-600/14 blur-3xl"
          animate={{
            y: [0, -150, 0],
            x: [0, -80, 0],
          }}
          transition={{
            duration: 25,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
        />
        <motion.div
          className="absolute top-1/2 right-0 h-[380px] w-[380px] rounded-full bg-blue-600/12 blur-3xl"
          animate={{
            y: [0, -80, 0],
            x: [0, -150, 0],
          }}
          transition={{
            duration: 22,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
        />

        {/* Floating particles with improved animation */}
        {particles.map((particle, index) => (
          <motion.div
            key={index}
            className="absolute w-1 h-1 bg-gradient-to-r from-cyan-300 via-blue-400 to-cyan-300 rounded-full shadow-lg shadow-cyan-400/20"
            initial={{
              x: particle.x,
              y: particle.y,
              opacity: particle.opacity,
              scale: particle.scale,
            }}
            animate={{
              x: particle.animateX,
              y: particle.animateY,
              opacity: [0.3, 0.8, 0.3],
              scale: [0.8, 1.05, 0.8],
            }}
            transition={{
              duration: particle.duration,
              repeat: Infinity,
              ease: 'linear',
            }}
          />
        ))}

        {/* Animated grid - more visible */}
        <div
          className="absolute inset-0 opacity-10"
          style={{
            backgroundImage:
              'linear-gradient(0deg, transparent 24%, rgba(6,182,212,0.3) 25%, rgba(6,182,212,0.3) 26%, transparent 27%, transparent 74%, rgba(6,182,212,0.3) 75%, rgba(6,182,212,0.3) 76%, transparent 77%, transparent), linear-gradient(90deg, transparent 24%, rgba(6,182,212,0.3) 25%, rgba(6,182,212,0.3) 26%, transparent 27%, transparent 74%, rgba(6,182,212,0.3) 75%, rgba(6,182,212,0.3) 76%, transparent 77%, transparent)',
            backgroundSize: '60px 60px',
          }}
        />

        {/* Radial gradient overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/60 via-transparent to-transparent" />
      </div>

      {/* Content */}
      <div className="relative z-10 flex h-full flex-col gap-4 p-4 pt-5">
        <div className="flex justify-center pb-1 pt-1">
          <motion.div
            initial={{ y: -10, opacity: 0, scale: 0.96 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            transition={{ delay: 0.2, type: 'spring', stiffness: 110 }}
            className="relative flex items-center gap-4 rounded-full border border-cyan-300/15 bg-slate-900/70 px-5 py-3 backdrop-blur-xl shadow-[0_0_0_1px_rgba(34,211,238,0.06),0_0_24px_rgba(6,182,212,0.14)]"
          >
            <div className="absolute inset-x-6 -bottom-0.5 h-px bg-gradient-to-r from-transparent via-cyan-300/50 to-transparent" />
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-cyan-400/10 ring-1 ring-cyan-300/30">
              <motion.div
                animate={{ scale: [1, 1.18, 1] }}
                transition={{ duration: 2, repeat: Infinity }}
                className="h-2.5 w-2.5 rounded-full bg-cyan-300 shadow-[0_0_16px_rgba(103,232,249,0.9)]"
              />
            </div>
            <div className="flex flex-col items-start gap-0.5">
              <div className="flex items-center gap-3">
                <span className="text-sm font-semibold uppercase tracking-[0.35em] text-cyan-200">
                  Hierarchy Analyzer
                </span>
                <span className="rounded-full border border-emerald-400/25 bg-emerald-400/10 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.2em] text-emerald-300">
                  ● API Connected
                </span>
              </div>
              <span className="text-[11px] tracking-[0.28em] text-slate-400 uppercase">
                Hierarchical Relationship Processor
              </span>
            </div>
          </motion.div>
        </div>

        <div className="flex min-h-0 flex-1 items-stretch gap-4">
          {/* Left Panel - Input */}
          <div className="w-full md:w-[40%] card-strong rounded-2xl overflow-hidden border-cyan-300/15">
            <InputPanel onAnalyze={handleAnalyze} isLoading={isLoading} />
          </div>

          {/* Right Panel - Results */}
          <div className="hidden md:flex md:w-[60%] flex-col card-strong rounded-2xl overflow-hidden border-cyan-300/15">
            <ResultTabs result={result} responseTime={responseTime} />
          </div>
        </div>
      </div>

      {/* Mobile Results Modal */}
      {result && (
        <motion.div
          initial={{ y: 100, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 100, opacity: 0 }}
          className="md:hidden fixed inset-x-0 bottom-0 z-20 glass-dark rounded-t-2xl shadow-2xl max-h-[85vh] overflow-auto border-t border-l border-r"
        >
          <ResultTabs result={result} responseTime={responseTime} />
        </motion.div>
      )}

      {/* Corner accent lines */}
      <div className="absolute top-0 left-0 w-40 h-40 border-t-2 border-l-2 border-cyan-300/25 rounded-br-3xl shadow-lg shadow-cyan-300/10" />
      <div className="absolute bottom-0 right-0 w-40 h-40 border-b-2 border-r-2 border-purple-300/25 rounded-tl-3xl shadow-lg shadow-purple-300/10" />
    </div>
  );
}
