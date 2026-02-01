'use client';

import { memo } from 'react';
import { motion } from 'framer-motion';

export interface VariableInfo {
  name: string;
  value: unknown;
  type: 'number' | 'string' | 'boolean' | 'array' | 'object' | 'undefined';
  status: 'created' | 'modified' | 'deleted';
  history: unknown[];
}

interface VariableTrackerProps {
  variables: VariableInfo[];
  isLoading: boolean;
}

function getTypeColor(type: string): string {
  switch (type) {
    case 'number':
      return 'bg-blue-500/10 text-blue-400';
    case 'string':
      return 'bg-green-500/10 text-green-400';
    case 'boolean':
      return 'bg-purple-500/10 text-purple-400';
    case 'array':
      return 'bg-orange-500/10 text-orange-400';
    case 'object':
      return 'bg-pink-500/10 text-pink-400';
    default:
      return 'bg-gray-500/10 text-gray-400';
  }
}

function getStatusColor(status: string): string {
  switch (status) {
    case 'created':
      return 'bg-green-500/20 border-green-500/30';
    case 'modified':
      return 'bg-yellow-500/10 border-yellow-500/20';
    case 'deleted':
      return 'bg-red-500/10 border-red-500/20';
    default:
      return 'bg-muted border-border';
  }
}

function formatValue(value: unknown): string {
  if (value === null) return 'null';
  if (value === undefined) return 'undefined';
  if (typeof value === 'string') return `"${value}"`;
  if (Array.isArray(value)) return `[${value.length}]`;
  if (typeof value === 'object') return '{...}';
  return String(value);
}

function getVariableType(value: unknown): string {
  if (value === null) return 'object';
  if (Array.isArray(value)) return 'array';
  return typeof value as string;
}

const VariableTrackerMemo = memo(({ variables, isLoading }: VariableTrackerProps) => {
  if (isLoading && variables.length === 0) {
    return (
      <div className="flex h-full flex-col bg-card">
        <div className="border-b border-border px-4 py-3">
          <h2 className="text-sm font-semibold text-foreground">Variable States</h2>
        </div>
        <div className="flex-1 flex items-center justify-center">
          <div className="space-y-3 w-3/4">
            <div className="h-16 bg-muted rounded animate-pulse" />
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
          <h2 className="text-sm font-semibold text-foreground">Variable States</h2>
        </div>
        <div className="flex-1 flex items-center justify-center text-center px-4">
          <div>
            <p className="text-muted-foreground text-sm">
              Variables will appear <br /> as code executes
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-full flex-col bg-card">
      <div className="border-b border-border px-4 py-3">
        <h2 className="text-sm font-semibold text-foreground">Variable States</h2>
      </div>

      <div className="flex-1 overflow-y-auto px-4 py-4">
        <div className="space-y-3">
          {variables.map((variable, index) => {
            const type = variable.type || getVariableType(variable.value);

            return (
              <motion.div
                key={`${variable.name}-${index}`}
                initial={{ opacity: 0, y: 10, x: 20 }}
                animate={{ opacity: 1, y: 0, x: 0 }}
                transition={{ delay: index * 0.05, type: 'spring', stiffness: 400, damping: 30 }}
                whileHover={{ scale: 1.02, boxShadow: '0 10px 30px rgba(59, 130, 246, 0.2)' }}
                className={`rounded-lg border p-3 transition-all cursor-default ${getStatusColor(variable.status)}`}
              >
                <div className="flex items-start justify-between mb-2">
                  <code className="text-sm font-bold text-foreground font-mono">
                    {variable.name}
                  </code>
                  <span className={`text-xs px-2 py-0.5 rounded font-semibold ${getTypeColor(type)}`}>
                    {type}
                  </span>
                </div>

                <div className="mb-2 px-0">
                  <p className="text-lg font-semibold text-foreground font-mono">
                    {formatValue(variable.value)}
                  </p>
                </div>

                {/* Simple history visualization */}
                {variable.history && variable.history.length > 1 && (
                  <div className="flex items-end gap-1 h-8">
                    {variable.history.map((val, histIndex) => {
                      const height = Math.max(
                        10,
                        (40 * (Math.abs(Number(val) || 0) + 1)) / (Math.abs(Number(variable.history[0]) || 1) + 1)
                      );
                      return (
                        <div
                          key={histIndex}
                          className="flex-1 bg-primary/30 rounded-t transition-all hover:bg-primary/50"
                          style={{ height: `${height}%`, minHeight: '4px' }}
                          title={formatValue(val)}
                        />
                      );
                    })}
                  </div>
                )}
              </motion.div>
            );
          })}
        </div>
      </div>
    </div>
  );
});

VariableTrackerMemo.displayName = 'VariableTracker';

export const VariableTracker = VariableTrackerMemo;
