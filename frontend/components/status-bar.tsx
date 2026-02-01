'use client';

import { Download } from 'lucide-react';
import { Button } from './ui/button';

interface StatusBarProps {
  status: string;
  totalSteps: number;
  executionTime: number;
  onExport: () => void;
}

export function StatusBar({
  status,
  totalSteps,
  executionTime,
}: StatusBarProps) {
  const handleExport = () => {
    const data = {
      status,
      totalSteps,
      executionTime,
      exportedAt: new Date().toISOString(),
    };
    const blob = new Blob([JSON.stringify(data, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `syntrace-trace-${Date.now()}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <footer className="border-t border-border bg-card">
      <div className="flex items-center justify-between px-6 py-3 text-sm">
        <div>
          <span className="text-muted-foreground">
            {status}
          </span>
        </div>

        <div className="flex items-center gap-6 text-muted-foreground">
          <div className="flex items-center gap-2">
            <span>Total steps:</span>
            <span className="font-mono font-semibold text-foreground">{totalSteps}</span>
          </div>
          <div className="h-4 w-0.5 bg-border" />
          <div className="flex items-center gap-2">
            <span>Time:</span>
            <span className="font-mono font-semibold text-foreground">{executionTime}ms</span>
          </div>
        </div>

        <Button
          onClick={handleExport}
          variant="ghost"
          size="sm"
          className="text-muted-foreground hover:text-foreground"
        >
          <Download className="h-4 w-4 mr-1" />
          Export Trace
        </Button>
      </div>
    </footer>
  );
}
