'use client';

import { useState, useRef, useEffect, useCallback } from 'react';
import { Play, ChevronDown } from 'lucide-react';
import { Button } from './ui/button';
import { motion } from 'framer-motion';

const SAMPLE_PYTHON = `def factorial(n):
    if n == 0:
        return 1
    return n * factorial(n-1)

result = factorial(5)`;

const SAMPLE_JAVASCRIPT = `function factorial(n) {
    if (n === 0) {
        return 1;
    }
    return n * factorial(n - 1);
}

const result = factorial(5);`;

interface CodeEditorProps {
  onRun: (code: string, language: string) => void;
  isLoading: boolean;
  activeLineNumber?: number | null;
}

export function CodeEditor({ onRun, isLoading, activeLineNumber }: CodeEditorProps) {
  const [code, setCode] = useState(SAMPLE_PYTHON);
  const [language, setLanguage] = useState('python');
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const lineRefs = useRef<(HTMLDivElement | null)[]>([]);
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    if (language === 'python') {
      setCode(SAMPLE_PYTHON);
    } else {
      setCode(SAMPLE_JAVASCRIPT);
    }
  }, [language]);

  // Ctrl+Enter to run
  const handleKeyDown = useCallback((e: React.KeyboardEvent) => {
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
      e.preventDefault();
      if (code.trim() && !isLoading) {
        setHasError(false);
        onRun(code, language);
      }
    }
  }, [code, language, isLoading, onRun]);

  const handleRun = () => {
    if (code.trim()) {
      setHasError(false);
      onRun(code, language);
    } else {
      setHasError(true);
    }
  };

  // Scroll active line into view
  useEffect(() => {
    if (activeLineNumber != null) {
      const lineEl = lineRefs.current[activeLineNumber - 1];
      lineEl?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    }
  }, [activeLineNumber]);

  const lines = code.split('\n');

  return (
    <div className="flex h-full flex-col bg-card">
      <div className="flex items-center justify-between border-b border-border px-4 py-3 bg-muted/30">
        <h2 className="text-sm font-semibold text-foreground">Code Editor</h2>
        <div className="flex items-center gap-2">
          <span className="text-xs text-muted-foreground hidden sm:block">Ctrl+Enter to run</span>
          <div className="relative">
            <select
              value={language}
              onChange={(e) => setLanguage(e.target.value)}
              className="appearance-none bg-muted px-3 py-1.5 pr-8 text-sm rounded border border-border text-foreground cursor-pointer hover:bg-muted/80 transition-colors"
            >
              <option value="python">Python</option>
              <option value="javascript">JavaScript</option>
            </select>
            <ChevronDown className="pointer-events-none absolute right-2 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-auto">
        <div className="flex min-h-full">
          {/* Line numbers + highlight gutter */}
          <div className="select-none border-r border-border bg-muted/50 text-right text-xs text-muted-foreground font-mono">
            {lines.map((_, i) => {
              const lineNum = i + 1;
              const isActive = activeLineNumber === lineNum;
              return (
                <div
                  key={i}
                  ref={(el) => { lineRefs.current[i] = el; }}
                  className={`h-6 px-3 flex items-center justify-end transition-colors ${isActive ? 'bg-primary/20 text-primary font-bold' : ''
                    }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="line-indicator"
                      className="mr-1 text-primary"
                      initial={{ opacity: 0, x: -4 }}
                      animate={{ opacity: 1, x: 0 }}
                    >
                      ▶
                    </motion.span>
                  )}
                  {lineNum}
                </div>
              );
            })}
          </div>

          {/* Editor overlay — highlighted lines + textarea */}
          <div className="relative flex-1">
            {/* Active line highlight overlay */}
            {activeLineNumber != null && (
              <motion.div
                layoutId="active-line-bg"
                className="absolute left-0 right-0 bg-primary/10 border-l-2 border-primary pointer-events-none z-10"
                style={{
                  top: `${(activeLineNumber - 1) * 24 + 16}px`,
                  height: '24px',
                }}
                transition={{ type: 'spring', stiffness: 400, damping: 35 }}
              />
            )}

            {/* Actual textarea */}
            <textarea
              ref={textareaRef}
              value={code}
              onChange={(e) => {
                setCode(e.target.value);
                setHasError(false);
              }}
              onKeyDown={handleKeyDown}
              className="relative w-full h-full resize-none bg-transparent px-4 py-4 font-mono text-sm text-foreground outline-none leading-6 z-20"
              spellCheck="false"
              style={{ fontFamily: "'Fira Code', 'Geist Mono', monospace" }}
            />
          </div>
        </div>
      </div>

      {hasError && (
        <div className="border-t border-destructive bg-destructive/10 px-4 py-2">
          <p className="text-sm text-destructive">Please enter some code before running analysis.</p>
        </div>
      )}

      <div className="border-t border-border bg-muted/50 px-4 py-3">
        <Button
          onClick={handleRun}
          disabled={isLoading}
          className="w-full bg-gradient-to-r from-primary to-blue-600 text-white hover:from-blue-600 hover:to-blue-700 hover:shadow-lg hover:shadow-primary/50 transition-all duration-200 disabled:opacity-50"
        >
          <Play className={`h-4 w-4 mr-2 ${isLoading ? 'animate-spin' : ''}`} />
          {isLoading ? 'Analyzing...' : 'Run Analysis'}
        </Button>
      </div>
    </div>
  );
}
