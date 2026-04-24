'use client';

import { motion } from 'framer-motion';
import { CheckCircle2, AlertCircle } from 'lucide-react';

interface ComplianceChecklistProps {
  isTree: boolean;
  nodeCount: number;
  cycleCount: number;
  multiParentCount: number;
  invalidEdgeCount: number;
}

export function ComplianceChecklist({
  isTree,
  nodeCount,
  cycleCount,
  multiParentCount,
  invalidEdgeCount,
}: ComplianceChecklistProps) {
  const checks = [
    {
      label: 'No Cycles',
      passed: cycleCount === 0,
      description: 'Graph is acyclic',
    },
    {
      label: 'Single Parent',
      passed: multiParentCount === 0,
      description: 'Each node has at most one parent',
    },
    {
      label: 'Valid Edges',
      passed: invalidEdgeCount === 0,
      description: 'No self-loops or duplicates',
    },
    {
      label: 'Tree Structure',
      passed: isTree,
      description: 'Meets tree definition',
    },
  ];

  const passCount = checks.filter((c) => c.passed).length;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.3 }}
      className="space-y-4 p-4 bg-gradient-to-br from-slate-800/30 to-slate-900/30 border border-slate-700/50 rounded-lg"
    >
      <div className="flex items-center justify-between mb-4">
        <h4 className="text-sm font-semibold text-white">Spec Compliance</h4>
        <div className="text-xs font-medium text-slate-400">
          {passCount}/{checks.length} passed
        </div>
      </div>

      <div className="space-y-2">
        {checks.map((check, idx) => (
          <motion.div
            key={check.label}
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.4 + idx * 0.05 }}
            className={`flex items-start gap-3 p-2 rounded transition-colors ${
              check.passed
                ? 'bg-green-500/10'
                : 'bg-yellow-500/10'
            }`}
          >
            {check.passed ? (
              <CheckCircle2 className="w-4 h-4 text-green-400 flex-shrink-0 mt-0.5" />
            ) : (
              <AlertCircle className="w-4 h-4 text-yellow-400 flex-shrink-0 mt-0.5" />
            )}
            <div className="flex-1 min-w-0">
              <p className="text-xs font-medium text-slate-200">
                {check.label}
              </p>
              <p className="text-xs text-slate-400 mt-0.5">
                {check.description}
              </p>
            </div>
          </motion.div>
        ))}
      </div>
    </motion.div>
  );
}
