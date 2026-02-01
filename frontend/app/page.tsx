'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Header } from '@/components/header';
import { CodeEditor } from '@/components/code-editor';
import { ExecutionTimeline, TimelineStep } from '@/components/execution-timeline';
import { VariableTracker, VariableInfo } from '@/components/variable-tracker';
import { StatusBar } from '@/components/status-bar';
import { simulateExecution } from '@/lib/execution-engine';

export default function Home() {
  const [isLoading, setIsLoading] = useState(false);
  const [steps, setSteps] = useState<TimelineStep[]>([]);
  const [variables, setVariables] = useState<VariableInfo[]>([]);
  const [currentStep, setCurrentStep] = useState(0);
  const [executionTime, setExecutionTime] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [autoPlay, setAutoPlay] = useState(false);
  const [playbackSpeed, setPlaybackSpeed] = useState(1);
  const autoPlayRef = useRef<NodeJS.Timeout | null>(null);
  const [status, setStatus] = useState('Ready to analyze');

  // Auto-play functionality
  useEffect(() => {
    if (autoPlayRef.current) {
      clearInterval(autoPlayRef.current);
    }

    if (autoPlay && steps.length > 0 && currentStep < steps.length - 1) {
      const speed = playbackSpeed || 1;
      const interval = Math.max(500 / speed, 100); // Faster with higher speed

      autoPlayRef.current = setInterval(() => {
        setCurrentStep((prev) => {
          if (prev < steps.length - 1) {
            return prev + 1;
          }
          return prev;
        });
      }, interval);
    } else if (autoPlay && currentStep === steps.length - 1) {
      setAutoPlay(false);
    }

    return () => {
      if (autoPlayRef.current) {
        clearInterval(autoPlayRef.current);
      }
    };
  }, [autoPlay, playbackSpeed, steps.length, currentStep]);

  const handleRun = useCallback(
    async (code: string, language: string) => {
      setIsLoading(true);
      setError(null);
      setCurrentStep(0);
      setStatus('Analyzing...');

      try {
        // Simulate async execution
        await new Promise((resolve) => setTimeout(resolve, 600));

        const result = simulateExecution(code, language);

        if (result.error) {
          setError(result.error);
          setStatus('Analysis failed');
        } else {
          setSteps(result.steps);
          setVariables(result.variables);
          setExecutionTime(result.executionTime);
          setStatus('Analysis complete');

          // Update header status
          if (result.steps.length > 0) {
            setStatus(
              `Ready to trace - ${result.steps.length} steps found`
            );
          }
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Unknown error occurred');
        setStatus('Analysis failed');
      } finally {
        setIsLoading(false);
      }
    },
    []
  );

  const handleStepClick = (stepNumber: number) => {
    setCurrentStep(stepNumber);
    if (autoPlay) {
      setAutoPlay(false);
    }
  };

  // Get current variables at this step
  const currentVariables = currentStep > 0 && steps[currentStep - 1]?.variables
    ? Object.entries(steps[currentStep - 1].variables).map(([name, value]) => ({
        name,
        value,
        type: Array.isArray(value) ? 'array' : typeof value as any,
        status: 'modified' as const,
        history: [value],
      }))
    : variables.slice(0, currentStep > 0 ? Math.min(currentStep, variables.length) : 0);

  return (
    <div className="flex h-screen flex-col bg-background text-foreground">
      {/* Header */}
      <Header
        autoPlay={autoPlay}
        onAutoPlayChange={setAutoPlay}
        playbackSpeed={playbackSpeed}
        onSpeedChange={setPlaybackSpeed}
      />

      {/* Error Banner */}
      <AnimatePresence>
        {error && (
          <motion.div
            initial={{ opacity: 0, height: 0, y: -10 }}
            animate={{ opacity: 1, height: 'auto', y: 0 }}
            exit={{ opacity: 0, height: 0, y: -10 }}
            transition={{ duration: 0.2 }}
            className="border-b border-destructive bg-destructive/10"
          >
            <div className="px-6 py-3 text-sm text-destructive">{error}</div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Content - 3 Panel Layout */}
      <div className="flex-1 overflow-hidden">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.3 }}
          className="grid grid-cols-10 h-full gap-0"
        >
          {/* Left Panel - Code Editor (40%) */}
          <motion.div
            className="col-span-4 border-r border-border"
            whileHover={{ boxShadow: '0 0 20px rgba(59, 130, 246, 0.1)' }}
            transition={{ duration: 0.2 }}
          >
            <CodeEditor onRun={handleRun} isLoading={isLoading} />
          </motion.div>

          {/* Middle Panel - Execution Timeline (30%) */}
          <motion.div
            className="col-span-3 border-r border-border"
            whileHover={{ boxShadow: '0 0 20px rgba(6, 182, 212, 0.05)' }}
            transition={{ duration: 0.2 }}
          >
            <ExecutionTimeline
              steps={steps}
              currentStep={currentStep}
              onStepClick={handleStepClick}
              isLoading={isLoading}
            />
          </motion.div>

          {/* Right Panel - Variable Tracker (30%) */}
          <motion.div
            className="col-span-3"
            whileHover={{ boxShadow: '0 0 20px rgba(59, 130, 246, 0.05)' }}
            transition={{ duration: 0.2 }}
          >
            <VariableTracker
              variables={currentVariables}
              isLoading={isLoading}
            />
          </motion.div>
        </motion.div>
      </div>

      {/* Status Bar */}
      <StatusBar
        status={status}
        totalSteps={steps.length}
        executionTime={executionTime}
        onExport={() => {}}
      />

      {/* Responsive Mobile View */}
      <style>{`
        @media (max-width: 1024px) {
          .grid {
            @apply grid-cols-1;
          }
          .col-span-4,
          .col-span-3 {
            @apply col-span-1;
          }
          .border-r {
            @apply border-r-0 border-b;
          }
        }
      `}</style>
    </div>
  );
}
