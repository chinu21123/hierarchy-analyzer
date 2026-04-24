'use client';

import { motion } from 'framer-motion';
import { CheckCircle2, AlertTriangle, XCircle, TrendingUp } from 'lucide-react';
import { ComplianceChecklist } from './ComplianceChecklist';

interface AnalyticsDashboardProps {
  isTree: boolean;
  cycleCount: number;
  nodeCount: number;
  edgeCount: number;
  depthStats: {
    max: number;
    roots: number;
  };
  invalidEdges: {
    duplicate: number;
    self_loop: number;
    invalid_node: number;
  };
  multiParentCount: number;
  responseTime: number;
}

const StatCard = ({
  icon: Icon,
  label,
  value,
  color,
  delay,
}: {
  icon: React.ReactNode;
  label: string;
  value: string | number;
  color: 'green' | 'yellow' | 'red' | 'blue';
  delay: number;
}) => {
  const colorClasses = {
    green:
      'bg-gradient-to-br from-emerald-500/15 to-green-500/10 border-emerald-500/30 text-emerald-400 glow-cyan',
    yellow:
      'bg-gradient-to-br from-amber-500/15 to-yellow-500/10 border-amber-500/30 text-amber-400 glow-accent',
    red: 'bg-gradient-to-br from-red-500/15 to-rose-500/10 border-red-500/30 text-red-400 glow-cyan',
    blue: 'bg-gradient-to-br from-blue-500/15 to-cyan-500/10 border-cyan-500/30 text-cyan-400 glow-cyan',
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ delay, duration: 0.4, type: 'spring', stiffness: 100 }}
      className={`backdrop-blur-xl ${colorClasses[color]} border rounded-xl p-5 hover:shadow-lg transition-all duration-300`}
      whileHover={{ y: -4 }}
    >
      <div className="flex items-start justify-between gap-4">
        <div className="flex-1">
          <p className="text-xs font-semibold text-slate-400 mb-2 uppercase tracking-wider">
            {label}
          </p>
          <p className="text-3xl font-bold text-white tracking-tight">
            {value}
          </p>
        </div>
        <motion.div
          animate={{ y: [0, -4, 0] }}
          transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
          className="text-2xl opacity-70"
        >
          {Icon}
        </motion.div>
      </div>
    </motion.div>
  );
};

export function AnalyticsDashboard({
  isTree,
  cycleCount,
  nodeCount,
  edgeCount,
  depthStats,
  invalidEdges,
  multiParentCount,
  responseTime,
}: AnalyticsDashboardProps) {
  const totalInvalid =
    invalidEdges.duplicate +
    invalidEdges.self_loop +
    invalidEdges.invalid_node;

  return (
    <div className="w-full space-y-6">
      {/* Premium Header with Status Badge */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="flex items-center justify-between"
      >
        <div>
          <h3 className="text-2xl font-bold text-gradient mb-1">
            Analysis Results
          </h3>
          <p className="text-xs text-slate-400 font-light">
            Complete graph validation and hierarchy insights
          </p>
        </div>
        <motion.div
          initial={{ scale: 0.8, opacity: 0, rotate: -10 }}
          animate={{ scale: 1, opacity: 1, rotate: 0 }}
          transition={{ delay: 0.2, type: 'spring', stiffness: 100 }}
          className={`flex items-center gap-2.5 px-5 py-2.5 rounded-lg font-semibold text-sm border backdrop-blur-sm ${
            isTree
              ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-400 glow-cyan'
              : 'bg-red-500/15 border-red-500/40 text-red-400 glow-cyan'
          }`}
        >
          {isTree ? (
            <>
              <motion.div
                animate={{ rotate: [0, 10, 0] }}
                transition={{ duration: 2, repeat: Infinity }}
              >
                <CheckCircle2 className="w-5 h-5" />
              </motion.div>
              <span>Valid Tree</span>
            </>
          ) : (
            <>
              <motion.div
                animate={{ scale: [1, 1.1, 1] }}
                transition={{ duration: 1.5, repeat: Infinity }}
              >
                <XCircle className="w-5 h-5" />
              </motion.div>
              <span>Not a Tree</span>
            </>
          )}
        </motion.div>
      </motion.div>

      {/* Primary Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <StatCard
          icon={<TrendingUp />}
          label="Total Nodes"
          value={nodeCount}
          color="blue"
          delay={0}
        />
        <StatCard
          icon={<TrendingUp />}
          label="Total Edges"
          value={edgeCount}
          color="blue"
          delay={0.1}
        />
        <StatCard
          icon={cycleCount === 0 ? <CheckCircle2 /> : <AlertTriangle />}
          label="Cycles Detected"
          value={cycleCount}
          color={cycleCount === 0 ? 'green' : 'red'}
          delay={0.2}
        />
        <StatCard
          icon={
            multiParentCount === 0 ? <CheckCircle2 /> : <AlertTriangle />
          }
          label="Multi-Parent Nodes"
          value={multiParentCount}
          color={multiParentCount === 0 ? 'green' : 'yellow'}
          delay={0.3}
        />
      </div>

      {/* Tree Structure Stats */}
      {nodeCount > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4, duration: 0.4 }}
          className="backdrop-blur-sm bg-gradient-to-br from-slate-500/10 to-slate-400/10 border border-slate-500/30 rounded-lg p-4"
        >
          <h4 className="text-sm font-semibold text-white mb-3">
            Tree Structure
          </h4>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <p className="text-xs text-slate-400">Maximum Depth</p>
              <p className="text-xl font-bold text-cyan-400">
                {depthStats.max >= 0 ? depthStats.max : 'N/A'}
              </p>
            </div>
            <div>
              <p className="text-xs text-slate-400">Root Nodes</p>
              <p className="text-xl font-bold text-blue-400">
                {depthStats.roots}
              </p>
            </div>
          </div>
        </motion.div>
      )}

      {/* Compliance Checklist */}
      <ComplianceChecklist
        isTree={isTree}
        nodeCount={nodeCount}
        cycleCount={cycleCount}
        multiParentCount={multiParentCount}
        invalidEdgeCount={
          invalidEdges.duplicate +
          invalidEdges.self_loop +
          invalidEdges.invalid_node
        }
      />

      {/* Invalid Edges Summary */}
      {totalInvalid > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6, duration: 0.4 }}
          className="backdrop-blur-sm bg-gradient-to-br from-red-500/10 to-rose-500/10 border border-red-500/30 rounded-lg p-4"
        >
          <h4 className="text-sm font-semibold text-white mb-3">
            Invalid Edges Detected
          </h4>
          <div className="space-y-2 text-sm">
            {invalidEdges.duplicate > 0 && (
              <div className="flex justify-between text-slate-300">
                <span>Duplicate edges:</span>
                <span className="font-semibold text-red-400">
                  {invalidEdges.duplicate}
                </span>
              </div>
            )}
            {invalidEdges.self_loop > 0 && (
              <div className="flex justify-between text-slate-300">
                <span>Self-loops:</span>
                <span className="font-semibold text-red-400">
                  {invalidEdges.self_loop}
                </span>
              </div>
            )}
            {invalidEdges.invalid_node > 0 && (
              <div className="flex justify-between text-slate-300">
                <span>Invalid nodes:</span>
                <span className="font-semibold text-red-400">
                  {invalidEdges.invalid_node}
                </span>
              </div>
            )}
          </div>
        </motion.div>
      )}

      {/* Performance Footer */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.7 }}
        className="text-xs text-slate-500 pt-4 border-t border-slate-700/50 flex items-center justify-between"
      >
        <span>Analysis complete</span>
        <span className="text-cyan-400">
          {responseTime}ms
        </span>
      </motion.div>
    </div>
  );
}
