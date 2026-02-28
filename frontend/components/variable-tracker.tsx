'use client';

import { memo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronDown, ChevronUp } from 'lucide-react';

export interface VariableInfo {
  name: string;
  value: unknown;
  type: string;
  status: 'created' | 'modified' | 'deleted' | 'unchanged';
  history: unknown[];
}

interface VariableTrackerProps {
  variables: VariableInfo[];
  isLoading: boolean;
}

function getTypeColor(type: string): string {
  switch (type) {
    case 'number': return 'bg-blue-500/15 text-blue-400 border border-blue-500/20';
    case 'string': return 'bg-green-500/15 text-green-400 border border-green-500/20';
    case 'boolean': return 'bg-purple-500/15 text-purple-400 border border-purple-500/20';
    case 'array': return 'bg-orange-500/15 text-orange-400 border border-orange-500/20';
    case 'object': return 'bg-pink-500/15 text-pink-400 border border-pink-500/20';
    default: return 'bg-gray-500/15 text-gray-400 border border-gray-500/20';
  }
}

function getStatusStyle(status: string): { border: string; bg: string; dot: string; label: string } {
  switch (status) {
    case 'created':
      return { border: 'border-emerald-500/40', bg: 'bg-emerald-500/5', dot: 'bg-emerald-400', label: 'text-emerald-400' };
    case 'modified':
      return { border: 'border-amber-500/40', bg: 'bg-amber-500/5', dot: 'bg-amber-400', label: 'text-amber-400' };
    case 'deleted':
      return { border: 'border-red-500/30', bg: 'bg-red-500/5', dot: 'bg-red-400', label: 'text-red-400' };
    default:
      return { border: 'border-border/50', bg: 'bg-muted/10', dot: 'bg-muted-foreground', label: 'text-muted-foreground' };
  }
}

function formatValue(value: unknown): string {
  if (value === null) return 'null';
  if (value === undefined) return 'undefined';
  if (typeof value === 'string') return `"${value}"`;
  if (Array.isArray(value)) return `[${value.map(v => formatValue(v)).join(', ')}]`;
  if (typeof value === 'object') return JSON.stringify(value);
  return String(value);
}

function VariableCard({ variable }: { variable: VariableInfo }) {
  const [expanded, setExpanded] = useState(false);
  const styles = getStatusStyle(variable.status);
  const hasHistory = variable.history && variable.history.length > 1;

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ type: 'spring', stiffness: 400, damping: 30 }}
      className={`rounded-lg border p-3 transition-all ${styles.border} ${styles.bg}`}
    >
      {/* Header row */}
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-2">
          <span className={`inline-block h-2 w-2 rounded-full flex-shrink-0 ${styles.dot}`} />
          <code className="text-sm font-bold text-foreground font-mono">{variable.name}</code>
          <span className={`text-xs capitalize ${styles.label}`}>{variable.status}</span>
        </div>
        <span className={`text-xs px-2 py-0.5 rounded font-mono font-semibold ${getTypeColor(variable.type)}`}>
          {variable.type}
        </span>
      </div>

      {/* Current value */}
      <div className={`rounded px-2 py-1.5 mb-2 font-mono text-sm ${variable.status === 'deleted' ? 'opacity-40 line-through' : ''}`}>
        <span className="text-foreground break-all">{formatValue(variable.value)}</span>
      </div>

      {/* History */}
      {hasHistory && (
        <div>
          <button
            onClick={() => setExpanded(!expanded)}
            className="flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground transition-colors mb-1"
          >
            {expanded ? <ChevronUp className="h-3 w-3" /> : <ChevronDown className="h-3 w-3" />}
            History ({variable.history.length} values)
          </button>

          <AnimatePresence>
            {expanded && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="overflow-hidden"
              >
                <div className="flex flex-wrap gap-1 pt-1">
                  {variable.history.map((val, i) => {
                    const isLast = i === variable.history.length - 1;
                    return (
                      <span
                        key={i}
                        className={`text-xs font-mono px-1.5 py-0.5 rounded ${isLast
                            ? 'bg-primary/20 text-primary border border-primary/30'
                            : 'bg-muted/50 text-muted-foreground'
                          }`}
                        title={`Step ${i + 1}`}
                      >
                        {formatValue(val)}
                      </span>
                    );
                  })}
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Mini bar chart for numeric history */}
          {!expanded && variable.type === 'number' && variable.history.length > 1 && (
            <div className="flex items-end gap-0.5 h-6 mt-1">
              {variable.history.map((val, i) => {
                const max = Math.max(...variable.history.map(v => Math.abs(Number(v) || 0)), 1);
                const height = Math.max(15, (Math.abs(Number(val) || 0) / max) * 100);
                const isLast = i === variable.history.length - 1;
                return (
                  <div
                    key={i}
                    className={`flex-1 rounded-t transition-all ${isLast ? 'bg-primary/60' : 'bg-muted-foreground/30'}`}
                    style={{ height: `${height}%`, minHeight: '3px' }}
                    title={formatValue(val)}
                  />
                );
              })}
            </div>
          )}
        </div>
      )}
    </motion.div>
  );
}

const VariableTrackerMemo = memo(({ variables, isLoading }: VariableTrackerProps) => {
  const activeVars = variables.filter(v => v.status !== 'deleted');
  const deletedVars = variables.filter(v => v.status === 'deleted');

  if (isLoading && variables.length === 0) {
    return (
      <div className="flex h-full flex-col bg-card">
        <div className="border-b border-border px-4 py-3">
          <h2 className="text-sm font-semibold text-foreground">Variable Inspector</h2>
        </div>
        <div className="flex-1 flex items-center justify-center">
          <div className="space-y-3 w-3/4">
            <div className="h-16 bg-muted rounded animate-pulse" />
            <div className="h-16 bg-muted rounded animate-pulse" />
          </div>
        </div>
      </div>
    );
  }

  if (!isLoading && variables.length === 0) {
    return (
      <div className="flex h-full flex-col bg-card">
        <div className="border-b border-border px-4 py-3">
          <h2 className="text-sm font-semibold text-foreground">Variable Inspector</h2>
        </div>
        <div className="flex-1 flex items-center justify-center text-center px-4">
          <div>
            <div className="text-3xl mb-2">🔍</div>
            <p className="text-muted-foreground text-sm">
              Variables will appear<br />as code executes
            </p>
            <p className="text-muted-foreground/50 text-xs mt-2">Select a step to inspect</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-full flex-col bg-card">
      <div className="border-b border-border px-4 py-3 flex items-center justify-between">
        <h2 className="text-sm font-semibold text-foreground">Variable Inspector</h2>
        <div className="flex gap-2 text-xs text-muted-foreground">
          <span className="flex items-center gap-1">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 inline-block" />
            {activeVars.filter(v => v.status === 'created').length} new
          </span>
          <span className="flex items-center gap-1">
            <span className="h-1.5 w-1.5 rounded-full bg-amber-400 inline-block" />
            {activeVars.filter(v => v.status === 'modified').length} changed
          </span>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-4 py-4">
        <div className="space-y-3">
          {activeVars.map((variable, index) => (
            <VariableCard key={`${variable.name}-active-${index}`} variable={variable} />
          ))}

          {deletedVars.length > 0 && (
            <>
              <div className="flex items-center gap-2 pt-1">
                <div className="flex-1 h-px bg-border/50" />
                <span className="text-xs text-muted-foreground/60 px-2">out of scope</span>
                <div className="flex-1 h-px bg-border/50" />
              </div>
              {deletedVars.map((variable, index) => (
                <VariableCard key={`${variable.name}-deleted-${index}`} variable={variable} />
              ))}
            </>
          )}
        </div>
      </div>
    </div>
  );
});

VariableTrackerMemo.displayName = 'VariableTracker';

export const VariableTracker = VariableTrackerMemo;
