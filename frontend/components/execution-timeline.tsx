'use client';

import { memo, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';

export interface TimelineStep {
  id: string;
  stepNumber: number;
  lineNumber: number;
  code: string;
  timestamp: number;
  variables?: Record<string, {
    name: string;
    value: unknown;
    type: string;
    status: string;
    history: unknown[];
  }>;
}

interface ExecutionTimelineProps {
  steps: TimelineStep[];
  currentStep: number;
  onStepClick: (stepIndex: number) => void;
  isLoading: boolean;
}

function getVarChangeCount(step: TimelineStep): { created: number; modified: number; deleted: number } {
  const vars = Object.values(step.variables || {});
  return {
    created: vars.filter(v => v.status === 'created').length,
    modified: vars.filter(v => v.status === 'modified').length,
    deleted: vars.filter(v => v.status === 'deleted').length,
  };
}

const ExecutionTimelineMemo = memo(
  ({ steps, currentStep, onStepClick, isLoading }: ExecutionTimelineProps) => {
    const currentRef = useRef<HTMLDivElement>(null);

    // Auto-scroll active step into view
    useEffect(() => {
      currentRef.current?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    }, [currentStep]);

    if (isLoading && steps.length === 0) {
      return (
        <div className="flex h-full flex-col bg-card">
          <div className="border-b border-border px-4 py-3">
            <h2 className="text-sm font-semibold text-foreground">Execution Timeline</h2>
          </div>
          <div className="flex-1 flex items-center justify-center">
            <div className="space-y-2">
              <div className="h-4 w-32 bg-muted rounded animate-pulse" />
              <div className="h-4 w-40 bg-muted rounded animate-pulse" />
              <div className="h-4 w-36 bg-muted rounded animate-pulse" />
            </div>
          </div>
        </div>
      );
    }

    if (!isLoading && steps.length === 0) {
      return (
        <div className="flex h-full flex-col bg-card">
          <div className="border-b border-border px-4 py-3">
            <h2 className="text-sm font-semibold text-foreground">Execution Timeline</h2>
          </div>
          <div className="flex-1 flex items-center justify-center text-center px-4">
            <div>
              <div className="text-3xl mb-2">⏱️</div>
              <p className="text-muted-foreground text-sm">
                Paste your code and click<br />Run Analysis
              </p>
            </div>
          </div>
        </div>
      );
    }

    return (
      <div className="flex h-full flex-col bg-card">
        <div className="border-b border-border px-4 py-3 flex items-center justify-between">
          <h2 className="text-sm font-semibold text-foreground">Execution Timeline</h2>
          <span className="text-xs text-muted-foreground font-mono">
            Line {steps[currentStep]?.lineNumber}
          </span>
        </div>

        <div className="flex-1 overflow-y-auto px-4 py-4">
          <div className="relative space-y-0">
            {/* Vertical timeline line */}
            {steps.length > 1 && (
              <div className="absolute left-6 top-4 bottom-4 w-0.5 bg-gradient-to-b from-primary/50 via-primary/20 to-transparent" />
            )}

            {steps.map((step, index) => {
              const isPast = index < currentStep;
              const isCurrent = index === currentStep;
              const isFuture = index > currentStep;
              const changes = getVarChangeCount(step);
              const hasChanges = changes.created + changes.modified > 0;

              return (
                <div
                  key={step.id}
                  ref={isCurrent ? currentRef : undefined}
                >
                  <motion.div
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: Math.min(index * 0.03, 0.5) }}
                    className="relative mb-4 pl-16"
                  >
                    {/* Step badge */}
                    <motion.button
                      onClick={() => onStepClick(index)}
                      whileHover={{ scale: 1.1 }}
                      whileTap={{ scale: 0.95 }}
                      className={`absolute left-0 h-12 w-12 rounded-full flex items-center justify-center font-mono text-xs font-semibold transition-all cursor-pointer ${isCurrent
                          ? 'bg-primary text-primary-foreground ring-2 ring-primary ring-offset-2 ring-offset-card scale-110 shadow-lg shadow-primary/50'
                          : isPast
                            ? 'bg-muted text-muted-foreground hover:bg-muted/80'
                            : 'bg-muted/40 text-muted-foreground/40 hover:bg-muted/60'
                        }`}
                    >
                      {isCurrent ? (
                        <motion.span
                          initial={{ scale: 0 }}
                          animate={{ scale: 1 }}
                          className="text-base"
                        >
                          {step.stepNumber}
                        </motion.span>
                      ) : (
                        step.stepNumber
                      )}
                    </motion.button>

                    {/* Step content card */}
                    <motion.div
                      animate={{
                        backgroundColor: isCurrent
                          ? 'rgba(59, 130, 246, 0.08)'
                          : 'transparent',
                      }}
                      transition={{ duration: 0.2 }}
                      className={`rounded border p-3 transition-all cursor-pointer ${isCurrent
                          ? 'border-primary/50'
                          : isPast
                            ? 'border-border/40 bg-muted/10'
                            : 'border-border/20 bg-transparent'
                        }`}
                      onClick={() => onStepClick(index)}
                    >
                      <div className="flex items-start justify-between mb-1">
                        <span
                          className={`text-xs font-mono font-semibold ${isCurrent
                              ? 'text-primary'
                              : isPast
                                ? 'text-muted-foreground'
                                : 'text-muted-foreground/40'
                            }`}
                        >
                          Line {step.lineNumber}
                        </span>
                        <div className="flex items-center gap-1">
                          {hasChanges && (
                            <>
                              {changes.created > 0 && (
                                <span className={`text-[10px] px-1 rounded font-mono ${isFuture ? 'bg-emerald-500/10 text-emerald-500/40' : 'bg-emerald-500/20 text-emerald-400'
                                  }`}>
                                  +{changes.created}
                                </span>
                              )}
                              {changes.modified > 0 && (
                                <span className={`text-[10px] px-1 rounded font-mono ${isFuture ? 'bg-amber-500/10 text-amber-500/40' : 'bg-amber-500/20 text-amber-400'
                                  }`}>
                                  ~{changes.modified}
                                </span>
                              )}
                            </>
                          )}
                          <span
                            className={`text-xs ${isCurrent
                                ? 'text-primary/60'
                                : isPast
                                  ? 'text-muted-foreground/50'
                                  : 'text-muted-foreground/25'
                              }`}
                          >
                            {step.timestamp}ms
                          </span>
                        </div>
                      </div>
                      <code
                        className={`block text-xs font-mono break-words ${isCurrent
                            ? 'text-foreground'
                            : isPast
                              ? 'text-muted-foreground'
                              : 'text-muted-foreground/40'
                          }`}
                      >
                        {step.code}
                      </code>
                    </motion.div>
                  </motion.div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    );
  }
);

ExecutionTimelineMemo.displayName = 'ExecutionTimeline';

export const ExecutionTimeline = ExecutionTimelineMemo;
