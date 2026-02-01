'use client';

import { useEffect, useRef, useCallback, useState } from 'react';
import { TimelineStep } from '@/components/execution-timeline';

interface UseExecutionPlayerProps {
  steps: TimelineStep[];
  autoPlay: boolean;
  playbackSpeed: number;
  onStepChange: (stepIndex: number) => void;
}

export function useExecutionPlayer({
  steps,
  autoPlay,
  playbackSpeed,
  onStepChange,
}: UseExecutionPlayerProps) {
  const [currentStep, setCurrentStep] = useState(0);
  const autoPlayRef = useRef<NodeJS.Timeout | null>(null);
  const hasAutoPlayedRef = useRef(false);

  // Handle auto-play
  useEffect(() => {
    if (autoPlayRef.current) {
      clearInterval(autoPlayRef.current);
    }

    if (autoPlay && steps.length > 0) {
      if (!hasAutoPlayedRef.current) {
        hasAutoPlayedRef.current = true;
      }

      const speed = playbackSpeed || 1;
      const baseInterval = 600; // Base interval in ms
      const interval = Math.max(baseInterval / speed, 100);

      autoPlayRef.current = setInterval(() => {
        setCurrentStep((prev) => {
          const nextStep = Math.min(prev + 1, steps.length - 1);
          onStepChange(nextStep);
          return nextStep;
        });
      }, interval);
    }

    return () => {
      if (autoPlayRef.current) {
        clearInterval(autoPlayRef.current);
      }
    };
  }, [autoPlay, playbackSpeed, steps.length, onStepChange]);

  const jumpToStep = useCallback((stepIndex: number) => {
    const validIndex = Math.max(0, Math.min(stepIndex, steps.length - 1));
    setCurrentStep(validIndex);
    onStepChange(validIndex);
  }, [steps.length, onStepChange]);

  const nextStep = useCallback(() => {
    if (currentStep < steps.length - 1) {
      jumpToStep(currentStep + 1);
    }
  }, [currentStep, steps.length, jumpToStep]);

  const previousStep = useCallback(() => {
    if (currentStep > 0) {
      jumpToStep(currentStep - 1);
    }
  }, [currentStep, jumpToStep]);

  const reset = useCallback(() => {
    jumpToStep(0);
  }, [jumpToStep]);

  return {
    currentStep,
    jumpToStep,
    nextStep,
    previousStep,
    reset,
    isAtEnd: currentStep === steps.length - 1,
    isAtStart: currentStep === 0,
    progress: steps.length > 0 ? (currentStep / (steps.length - 1)) * 100 : 0,
  };
}
