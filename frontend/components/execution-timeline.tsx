'use client';

import { memo } from 'react';
import { motion } from 'framer-motion';

export interface TimelineStep {
  id: string;
  stepNumber: number;
  lineNumber: number;
  code: string;
  timestamp: number;
  variables?: Record<string, unknown>;
}

interface ExecutionTimelineProps {
  steps: TimelineStep[];
  currentStep: number;
  onStepClick: (stepNumber: number) => void;
  isLoading: boolean;
}

const ExecutionTimelineMemo = memo(
  ({
    steps,
    currentStep,
    onStepClick,
    isLoading,
  }: ExecutionTimelineProps) => {
    if (isLoading && steps.length === 0) {
      return (
        <div className="flex h-full flex-col bg-card">
          <div className="border-b border-border px-4 py-3">
            <h2 className="text-sm font-semibold text-foreground">
              Execution Timeline
            </h2>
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
            <h2 className="text-sm font-semibold text-foreground">
              Execution Timeline
            </h2>
          </div>
          <div className="flex-1 flex items-center justify-center text-center px-4">
            <div>
              <p className="text-muted-foreground text-sm">
                Paste your code and click <br /> Run Analysis
              </p>
            </div>
          </div>
        </div>
      );
    }

    return (
      <div className="flex h-full flex-col bg-card">
        <div className="border-b border-border px-4 py-3">
          <h2 className="text-sm font-semibold text-foreground">
            Execution Timeline
          </h2>
        </div>

        <div className="flex-1 overflow-y-auto px-4 py-4">
          <div className="relative space-y-0">
            {/* Vertical timeline line */}
            {steps.length > 1 && (
              <div className="absolute left-6 top-4 bottom-4 w-0.5 bg-gradient-to-b from-primary/50 via-primary/30 to-transparent" />
            )}

            {steps.map((step, index) => {
              const isPast = index < currentStep;
              const isCurrent = index === currentStep;
              const isFuture = index > currentStep;

              return (
                <motion.div
                  key={step.id}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.05 }}
                  className="relative mb-6 pl-16"
                >
                  {/* Step badge */}
                  <motion.button
                    onClick={() => onStepClick(index)}
                    whileHover={{ scale: isFuture ? 1 : 1.1 }}
                    whileTap={{ scale: 0.95 }}
                    className={`absolute left-0 h-12 w-12 rounded-full flex items-center justify-center font-mono text-xs font-semibold transition-all cursor-pointer ${
                      isCurrent
                        ? 'bg-primary text-white ring-2 ring-primary ring-offset-2 ring-offset-card scale-110 shadow-lg shadow-primary/50'
                        : isPast
                          ? 'bg-muted text-muted-foreground hover:bg-muted/80'
                          : 'bg-muted/50 text-muted-foreground/50 hover:bg-muted/60'
                    }`}
                  >
                    {step.stepNumber}
                  </motion.button>

                  {/* Step content card */}
                  <motion.div
                    animate={{
                      backgroundColor: isCurrent
                        ? 'rgba(59, 130, 246, 0.1)'
                        : 'transparent',
                    }}
                    transition={{ duration: 0.2 }}
                    className={`rounded border p-3 transition-all ${
                      isCurrent
                        ? 'border-primary/50 bg-primary/5'
                        : isPast
                          ? 'border-border/50 bg-muted/20'
                          : 'border-border/30 bg-transparent'
                    }`}
                  >
                    <div className="flex items-start justify-between mb-1">
                      <span
                        className={`text-xs font-mono font-semibold ${
                          isCurrent
                            ? 'text-primary'
                            : isPast
                              ? 'text-muted-foreground'
                              : 'text-muted-foreground/50'
                        }`}
                      >
                        Line {step.lineNumber}
                      </span>
                      <span
                        className={`text-xs ${
                          isCurrent
                            ? 'text-primary/70'
                            : isPast
                              ? 'text-muted-foreground/60'
                              : 'text-muted-foreground/30'
                        }`}
                      >
                        {step.timestamp}ms
                      </span>
                    </div>
                    <code
                      className={`block text-xs font-mono break-words ${
                        isCurrent
                          ? 'text-foreground'
                          : isPast
                            ? 'text-muted-foreground'
                            : 'text-muted-foreground/50'
                      }`}
                    >
                      {step.code}
                    </code>
                  </motion.div>
                </motion.div>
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
