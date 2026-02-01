'use client';

import { motion } from 'framer-motion';
import { Settings, Zap } from 'lucide-react';
import { Button } from './ui/button';

interface HeaderProps {
  autoPlay: boolean;
  onAutoPlayChange: (value: boolean) => void;
  playbackSpeed: number;
  onSpeedChange: (value: number) => void;
}

export function Header({
  autoPlay,
  onAutoPlayChange,
  playbackSpeed,
  onSpeedChange,
}: HeaderProps) {
  return (
    <header className="border-b border-border bg-card/80 backdrop-blur-sm">
      <div className="flex items-center justify-between px-6 py-4">
        <motion.div
          className="flex items-center gap-3"
          initial={{ opacity: 0, x: -10 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.3 }}
        >
          <motion.div
            className="flex h-8 w-8 items-center justify-center rounded bg-gradient-to-br from-primary to-accent"
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.95 }}
          >
            <Zap className="h-5 w-5 text-white" />
          </motion.div>
          <div>
            <h1 className="font-semibold text-foreground">Syntrace</h1>
            <p className="text-xs text-muted-foreground">X-ray vision for your code</p>
          </div>
        </motion.div>

        <motion.div
          className="flex items-center gap-6"
          initial={{ opacity: 0, x: 10 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.3, delay: 0.1 }}
        >
          {/* Auto-play toggle */}
          <div className="flex items-center gap-2">
            <label className="text-sm text-muted-foreground">Auto-play</label>
            <motion.button
              onClick={() => onAutoPlayChange(!autoPlay)}
              className={`relative h-5 w-9 rounded-full transition-colors ${
                autoPlay ? 'bg-primary shadow-lg shadow-primary/50' : 'bg-muted'
              }`}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              <motion.div
                className="absolute top-0.5 h-4 w-4 rounded-full bg-white transition-transform"
                animate={{
                  x: autoPlay ? 20 : 2,
                }}
                transition={{ type: 'spring', stiffness: 300, damping: 30 }}
              />
            </motion.button>
          </div>

          {/* Speed control */}
          <div className="flex items-center gap-2">
            <label className="text-sm text-muted-foreground">Speed</label>
            <div className="flex items-center gap-2">
              <span className="text-xs">🐢</span>
              <input
                type="range"
                min="0.5"
                max="2"
                step="0.25"
                value={playbackSpeed}
                onChange={(e) => onSpeedChange(parseFloat(e.target.value))}
                className="h-1 w-24 bg-muted rounded cursor-pointer accent-primary"
              />
              <span className="text-xs">🐰</span>
            </div>
          </div>

          {/* Settings icon */}
          <motion.div whileHover={{ rotate: 90 }} transition={{ duration: 0.3 }}>
            <Button variant="ghost" size="icon" className="hover:bg-muted">
              <Settings className="h-5 w-5 text-muted-foreground" />
            </Button>
          </motion.div>
        </motion.div>

        {/* Avatar placeholder */}
        <motion.div
          className="h-8 w-8 rounded-full bg-gradient-to-br from-primary via-accent to-primary"
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.95 }}
        />
      </div>
    </header>
  );
}
