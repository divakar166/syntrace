# Syntrace Setup Guide

## Quick Start

### 1. Installation
```bash
npm install
```

### 2. Development
```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### 3. Build for Production
```bash
npm run build
npm run start
```

## Project Structure Overview

### `/app`
- **page.tsx** - Main application logic and state management
  - Manages execution state, auto-play, and playback speed
  - Handles code analysis trigger and error states
  - Coordinates between three panels

- **layout.tsx** - Root layout with metadata
  - Sets page title and description
  - Includes font configuration
  - Sets up Analytics

- **globals.css** - Design system and global styles
  - Dark theme color tokens
  - Custom animations (shimmer, pulse-glow)
  - Smooth scrollbar styling

### `/components`

#### UI Components (from shadcn/ui)
- Located in `components/ui/`
- Button, Card, Badge, Separator, etc.

#### Feature Components

**header.tsx**
- Logo with icon and tagline
- Auto-play toggle with smooth animations
- Playback speed slider
- Settings button
- User avatar

**code-editor.tsx**
- Language selector (Python/JavaScript)
- Line numbers
- Code textarea with Fira Code font
- Run Analysis button with loading state
- Error banner for validation

**execution-timeline.tsx**
- Vertical timeline visualization
- Step badges (clickable)
- Code snippet display
- Timestamp indicators
- Dotted connector lines
- Three states: past (gray), current (blue highlight), future (light gray)

**variable-tracker.tsx**
- Variable cards with status colors
  - Green: newly created
  - Yellow: modified
  - Red: deleted
- Type badges (number, string, boolean, etc.)
- Variable history sparklines
- Smooth card animations

**status-bar.tsx**
- Status message
- Total steps counter
- Execution time display
- Export Trace button (downloads JSON)

### `/lib`

**execution-engine.ts**
- `simulateExecution()` - Main simulation function
- Takes code string and language
- Returns execution steps and variable states
- Currently simulates factorial functions
- Can be extended for other patterns

### `/hooks`

**use-execution-player.ts**
- Custom hook for playback control
- Handles auto-play timing based on speed
- Provides: jumpToStep, nextStep, previousStep, reset
- Tracks progress percentage

**use-mobile.tsx** (provided)
- Detects mobile viewport
- Used for responsive design decisions

## Data Flow

### 1. Code Submission
```
User enters code → Clicks "Run Analysis"
  ↓
handleRun() triggers
  ↓
simulateExecution() processes code
  ↓
Steps and variables generated
  ↓
State updated in page.tsx
```

### 2. Execution Playback
```
Auto-play enabled
  ↓
useEffect watches autoPlay + playbackSpeed
  ↓
setInterval updates currentStep
  ↓
ExecutionTimeline highlights current step
  ↓
VariableTracker shows variables at this step
```

### 3. Step Navigation
```
User clicks timeline step or uses controls
  ↓
handleStepClick() called
  ↓
setCurrentStep(stepNumber)
  ↓
All panels update reactively
```

## Key Concepts

### TimelineStep Interface
```typescript
interface TimelineStep {
  id: string;                    // Unique identifier
  stepNumber: number;            // 1-indexed step number
  lineNumber: number;            // Source code line
  code: string;                  // Code snippet executed
  timestamp: number;             // Simulated execution time
  variables?: Record<string, unknown>; // State at this step
}
```

### VariableInfo Interface
```typescript
interface VariableInfo {
  name: string;
  value: unknown;
  type: 'number' | 'string' | 'boolean' | 'array' | 'object' | 'undefined';
  status: 'created' | 'modified' | 'deleted';
  history: unknown[];           // All previous values
}
```

## Styling System

### Design Tokens (app/globals.css)
```css
--primary: oklch(0.52 0.212 262.7);    /* Blue */
--accent: oklch(0.55 0.191 197);       /* Cyan */
--background: oklch(0.08 0 0);         /* Deep dark */
--card: oklch(0.12 0 0);               /* Dark slate */
--foreground: oklch(0.98 0 0);         /* White */
```

### Tailwind Classes
- Use semantic tokens: `bg-card`, `text-foreground`, `border-border`
- Avoid hardcoded colors like `bg-white`, `text-black`
- Use `text-muted-foreground` for secondary text
- Use `hover:bg-muted` for interactive elements

## Animations

### Framer Motion Usage
- **Container animations** - `motion.div` wrapping panels
- **Button interactions** - `whileHover`, `whileTap`
- **List animations** - Staggered with `delay`
- **State transitions** - `motion.div` for smooth color changes

### CSS Animations
- `.animate-shimmer` - Loading shimmer effect
- `.animate-pulse-glow` - Glow pulse effect
- `transition-all duration-200` - Smooth CSS transitions

## Responsive Breakpoints

```css
/* Desktop: full 3-panel layout */
grid grid-cols-10 h-full

/* Tablet/Mobile: stacked layout */
@media (max-width: 1024px) {
  .grid { @apply grid-cols-1; }
  .border-r { @apply border-r-0 border-b; }
}
```

## Extending Syntrace

### Add New Language
1. Update language selector in `code-editor.tsx`
2. Add sample code
3. Extend `execution-engine.ts` with language-specific parsing

### Add New Feature
1. Create component in `/components`
2. Import into `page.tsx`
3. Connect to state management
4. Add to layout grid or panels

### Customize Colors
Edit `.dark` theme in `app/globals.css`:
```css
.dark {
  --primary: your-color;
  --accent: your-color;
  /* ... other tokens */
}
```

## Performance Optimization

- Components use `memo()` for re-render prevention
- Timeline and Variable Tracker are memoized
- Auto-play uses `useRef` to avoid closure issues
- Animations use transform/opacity (GPU accelerated)

## Browser Support

- Chrome 90+
- Firefox 88+
- Safari 14+
- Edge 90+

Requires JavaScript enabled and CSS Grid support.

## Troubleshooting

### Slow Animations
- Check if GPU acceleration is enabled
- Reduce animation complexity
- Check browser dev tools Performance tab

### Variables Not Updating
- Verify `simulateExecution()` returns variables
- Check current step index
- Ensure variable history is populated

### Layout Issues
- Check viewport width for responsive breakpoints
- Verify Tailwind CSS is compiled
- Clear browser cache

## Contributing

To extend Syntrace:

1. Create feature branch
2. Add component in `/components`
3. Update types if needed
4. Test responsive layout
5. Add documentation
6. Submit changes

## Resources

- [Next.js Docs](https://nextjs.org/docs)
- [Tailwind CSS](https://tailwindcss.com)
- [Framer Motion](https://www.framer.com/motion)
- [Lucide Icons](https://lucide.dev)
- [shadcn/ui](https://ui.shadcn.com)
