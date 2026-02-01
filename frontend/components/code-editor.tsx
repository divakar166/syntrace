'use client';

import { useState, useRef, useEffect } from 'react';
import { Play, ChevronDown } from 'lucide-react';
import { Button } from './ui/button';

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
}

export function CodeEditor({ onRun, isLoading }: CodeEditorProps) {
  const [code, setCode] = useState(SAMPLE_PYTHON);
  const [language, setLanguage] = useState('python');
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    if (language === 'python') {
      setCode(SAMPLE_PYTHON);
    } else {
      setCode(SAMPLE_JAVASCRIPT);
    }
  }, [language]);

  const handleRun = () => {
    if (code.trim()) {
      setHasError(false);
      onRun(code, language);
    } else {
      setHasError(true);
    }
  };

  const lines = code.split('\n').length;

  return (
    <div className="flex h-full flex-col bg-card">
      <div className="flex items-center justify-between border-b border-border px-4 py-3 bg-muted/30">
        <h2 className="text-sm font-semibold text-foreground">Code Editor</h2>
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

      <div className="flex-1 overflow-auto">
        <div className="flex">
          {/* Line numbers */}
          <div className="select-none border-r border-border bg-muted/50 px-4 py-4 text-right text-xs text-muted-foreground font-mono">
            {Array.from({ length: lines }).map((_, i) => (
              <div key={i} className="h-6">
                {i + 1}
              </div>
            ))}
          </div>

          {/* Editor */}
          <textarea
            ref={textareaRef}
            value={code}
            onChange={(e) => {
              setCode(e.target.value);
              setHasError(false);
            }}
            className="flex-1 resize-none bg-card px-4 py-4 font-mono text-sm text-foreground outline-none"
            spellCheck="false"
            style={{ fontFamily: "'Fira Code', monospace" }}
          />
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
