'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronLeft, ChevronRight, SkipBack, SkipForward } from 'lucide-react';
import { Header } from '@/components/header';
import { CodeEditor } from '@/components/code-editor';
import { ExecutionTimeline, TimelineStep } from '@/components/execution-timeline';
import { VariableTracker, VariableInfo } from '@/components/variable-tracker';
import { StatusBar } from '@/components/status-bar';
import { executeCodeOnBackend } from '@/lib/execution-engine';
import { Button } from '@/components/ui/button';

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
      const interval = Math.max(500 / speed, 100);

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

  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!steps.length) return;
      if (e.target instanceof HTMLTextAreaElement) return;
      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
        e.preventDefault();
        setCurrentStep((prev) => Math.min(prev + 1, steps.length - 1));
        setAutoPlay(false);
      } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
        e.preventDefault();
        setCurrentStep((prev) => Math.max(prev - 1, 0));
        setAutoPlay(false);
      } else if (e.key === 'Home') {
        setCurrentStep(0);
        setAutoPlay(false);
      } else if (e.key === 'End') {
        setCurrentStep(steps.length - 1);
        setAutoPlay(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [steps.length]);

  const handleRun = useCallback(
    async (code: string, language: string) => {
      setIsLoading(true);
      setError(null);
      setCurrentStep(0);
      setStatus('Analyzing...');

      try {
        const result = await executeCodeOnBackend(code, language);

        if (result.error) {
          setError(result.error);
          setStatus('Analysis failed');
        } else {
          setSteps(result.steps);
          setVariables(result.variables);
          setExecutionTime(result.executionTime);

          if (result.steps.length > 0) {
            setStatus(`Ready to trace — ${result.steps.length} steps found`);
          } else {
            setStatus('Analysis complete');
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

  const handleStepClick = (stepIndex: number) => {
    setCurrentStep(stepIndex);
    if (autoPlay) setAutoPlay(false);
  };

  // Properly read variables from the current step's snapshot
  const currentVariables: VariableInfo[] = (() => {
    if (steps.length === 0) return [];
    const step = steps[currentStep];
    if (!step || !step.variables) return [];
    return Object.values(step.variables) as VariableInfo[];
  })();

  // Get the active line number for code highlighting
  const activeLineNumber = steps[currentStep]?.lineNumber ?? null;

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

      {/* Step Navigation Bar */}
      {steps.length > 0 && (
        <div className="flex items-center gap-3 border-b border-border bg-muted/20 px-4 py-1.5">
          <Button
            variant="ghost"
            size="icon"
            className="h-7 w-7"
            onClick={() => { setCurrentStep(0); setAutoPlay(false); }}
            disabled={currentStep === 0}
            title="First step (Home)"
          >
            <SkipBack className="h-3.5 w-3.5" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="h-7 w-7"
            onClick={() => { setCurrentStep((p) => Math.max(p - 1, 0)); setAutoPlay(false); }}
            disabled={currentStep === 0}
            title="Previous step (←)"
          >
            <ChevronLeft className="h-4 w-4" />
          </Button>

          {/* Progress slider */}
          <input
            type="range"
            min={0}
            max={steps.length - 1}
            value={currentStep}
            onChange={(e) => {
              setCurrentStep(Number(e.target.value));
              setAutoPlay(false);
            }}
            className="flex-1 accent-primary cursor-pointer"
          />

          <Button
            variant="ghost"
            size="icon"
            className="h-7 w-7"
            onClick={() => { setCurrentStep((p) => Math.min(p + 1, steps.length - 1)); setAutoPlay(false); }}
            disabled={currentStep === steps.length - 1}
            title="Next step (→)"
          >
            <ChevronRight className="h-4 w-4" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="h-7 w-7"
            onClick={() => { setCurrentStep(steps.length - 1); setAutoPlay(false); }}
            disabled={currentStep === steps.length - 1}
            title="Last step (End)"
          >
            <SkipForward className="h-3.5 w-3.5" />
          </Button>

          <span className="text-xs text-muted-foreground font-mono min-w-[60px] text-right">
            {currentStep + 1} / {steps.length}
          </span>
        </div>
      )}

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
            <CodeEditor
              onRun={handleRun}
              isLoading={isLoading}
              activeLineNumber={activeLineNumber}
            />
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
        onExport={() => { }}
      />
    </div>
  );
}
