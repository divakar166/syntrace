# Syntrace Developer Reference

## Quick Commands

```bash
# Development
npm run dev          # Start dev server (localhost:3000)
npm run build        # Build for production
npm run start        # Start production server
npm run lint         # Run ESLint

# Useful Patterns
Ctrl+C              # Stop dev server
npm install         # Install dependencies
npm list            # List installed packages
```

## File Quick Reference

| File | Purpose | Key Exports |
|------|---------|-------------|
| `app/page.tsx` | Main app logic | Home component |
| `app/layout.tsx` | Root layout | Layout wrapper |
| `app/globals.css` | Styles & tokens | CSS custom properties |
| `components/header.tsx` | Header UI | Header component |
| `components/code-editor.tsx` | Editor panel | CodeEditor component |
| `components/execution-timeline.tsx` | Timeline UI | ExecutionTimeline component |
| `components/variable-tracker.tsx` | Variables UI | VariableTracker component |
| `components/status-bar.tsx` | Footer | StatusBar component |
| `lib/execution-engine.ts` | Simulation | simulateExecution() |
| `hooks/use-execution-player.ts` | Playback hook | useExecutionPlayer() |

## Component Props

### Header
```typescript
interface HeaderProps {
  autoPlay: boolean;
  onAutoPlayChange: (value: boolean) => void;
  playbackSpeed: number;
  onSpeedChange: (value: number) => void;
}
```

### CodeEditor
```typescript
interface CodeEditorProps {
  onRun: (code: string, language: string) => void;
  isLoading: boolean;
}
```

### ExecutionTimeline
```typescript
interface ExecutionTimelineProps {
  steps: TimelineStep[];
  currentStep: number;
  onStepClick: (stepNumber: number) => void;
  isLoading: boolean;
}
```

### VariableTracker
```typescript
interface VariableTrackerProps {
  variables: VariableInfo[];
  isLoading: boolean;
}
```

### StatusBar
```typescript
interface StatusBarProps {
  status: string;
  totalSteps: number;
  executionTime: number;
  onExport: () => void;
}
```

## Common Tasks

### Add a Button with Gradient
```tsx
<Button className="bg-gradient-to-r from-primary to-blue-600 hover:from-blue-600 hover:to-blue-700">
  Action
</Button>
```

### Add Animated Component
```tsx
<motion.div
  initial={{ opacity: 0, y: 10 }}
  animate={{ opacity: 1, y: 0 }}
  transition={{ duration: 0.3 }}
  whileHover={{ scale: 1.05 }}
>
  Content
</motion.div>
```

### Add Card with Hover Effect
```tsx
<motion.div
  className="rounded-lg border bg-card p-4"
  whileHover={{ boxShadow: '0 10px 30px rgba(59, 130, 246, 0.2)' }}
>
  Card content
</motion.div>
```

### Use Design Tokens
```tsx
<div className="bg-card text-foreground border border-border">
  Uses design tokens instead of hardcoded colors
</div>
```

### Memoize Component
```typescript
const MyComponent = memo(({ prop }: Props) => {
  return <div>{prop}</div>;
});
MyComponent.displayName = 'MyComponent';
export const ComponentName = MyComponent;
```

## State Management Pattern

### Main App State (page.tsx)
```typescript
const [isLoading, setIsLoading] = useState(false);
const [steps, setSteps] = useState<TimelineStep[]>([]);
const [currentStep, setCurrentStep] = useState(0);
const [autoPlay, setAutoPlay] = useState(false);
const [playbackSpeed, setPlaybackSpeed] = useState(1);
```

### Derived State
```typescript
const currentVariables = currentStep > 0 && steps[currentStep - 1]?.variables
  ? Object.entries(steps[currentStep - 1].variables).map(([name, value]) => ({
      name,
      value,
      type: Array.isArray(value) ? 'array' : typeof value,
      status: 'modified',
      history: [value],
    }))
  : variables.slice(0, currentStep > 0 ? Math.min(currentStep, variables.length) : 0);
```

## Color Usage

### Background & Text
```css
/* Dark theme (default) */
background: var(--background);      /* Deep dark */
color: var(--foreground);           /* White */
border-color: var(--border);        /* Gray */
background: var(--card);            /* Card slate */
```

### Interactive Colors
```css
background: var(--primary);         /* Blue button */
background: var(--accent);          /* Cyan highlight */
color: var(--muted-foreground);     /* Secondary text */
```

### Status Colors (Inline)
```jsx
className="bg-blue-500/10 text-blue-400"      /* Info */
className="bg-green-500/10 text-green-400"    /* Success */
className="bg-yellow-500/10 text-yellow-400"  /* Warning */
className="bg-red-500/10 text-red-400"        /* Error */
```

## Layout Patterns

### 3-Panel Grid (Main App)
```tsx
<div className="grid grid-cols-10 h-full">
  <div className="col-span-4">Left (40%)</div>
  <div className="col-span-3">Middle (30%)</div>
  <div className="col-span-3">Right (30%)</div>
</div>
```

### Flexbox Container
```tsx
<div className="flex items-center justify-between gap-4 px-4 py-3">
  <div>Left</div>
  <div>Center</div>
  <div>Right</div>
</div>
```

### Responsive Stack
```tsx
<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
  {/* Items */}
</div>
```

## Common Patterns

### Toggle Switch
```tsx
<button
  onClick={() => setToggle(!toggle)}
  className={`relative h-5 w-9 rounded-full transition-colors ${
    toggle ? 'bg-primary' : 'bg-muted'
  }`}
>
  <motion.div
    className="absolute h-4 w-4 rounded-full bg-white"
    animate={{ x: toggle ? 20 : 2 }}
    transition={{ type: 'spring', stiffness: 300, damping: 30 }}
  />
</button>
```

### Loading State
```tsx
{isLoading ? (
  <Skeleton className="h-20 w-full" />
) : items.length === 0 ? (
  <EmptyState message="No items" />
) : (
  <ItemsList items={items} />
)}
```

### Error Banner
```tsx
<AnimatePresence>
  {error && (
    <motion.div
      initial={{ opacity: 0, height: 0 }}
      animate={{ opacity: 1, height: 'auto' }}
      exit={{ opacity: 0, height: 0 }}
      className="bg-destructive/10 border-b border-destructive p-4"
    >
      {error}
    </motion.div>
  )}
</AnimatePresence>
```

## Performance Tips

1. **Use memo() for static components**
   ```typescript
   export const MyComponent = memo(Component);
   ```

2. **Use useCallback for event handlers**
   ```typescript
   const handleClick = useCallback(() => {
     // handler logic
   }, [dependencies]);
   ```

3. **Avoid re-renders with proper keys**
   ```tsx
   {items.map((item) => (
     <div key={item.id}>{item.name}</div>
   ))}
   ```

4. **Lazy load with dynamic imports**
   ```typescript
   const Component = dynamic(() => import('./Component'));
   ```

5. **Use CSS transforms for animations**
   - Better than top/left properties
   - GPU accelerated
   - Smoother performance

## Debugging

### Debug Logs
```typescript
console.log('[v0] State:', { steps, currentStep, variables });
console.log('[v0] Error in function:', error.message);
console.log('[v0] Performance check:', Date.now() - startTime);
```

### React DevTools
- Install React Developer Tools extension
- Component tree inspection
- Props viewing
- Performance profiling

### Framer Motion Debugging
```tsx
<motion.div
  initial={{ opacity: 0 }}
  animate={{ opacity: 1 }}
  transition={{ duration: 0.5 }}
  // Add these for debugging:
  onAnimationComplete={() => console.log('Animation done')}
>
  Content
</motion.div>
```

## Testing Checklist

- [ ] Code runs without errors
- [ ] All components render
- [ ] State updates correctly
- [ ] Animations are smooth
- [ ] Responsive on all breakpoints
- [ ] Mobile touch friendly
- [ ] Accessibility (keyboard nav)
- [ ] Performance acceptable
- [ ] No console warnings
- [ ] Loading states work

## Deployment Checklist

- [ ] `npm run build` succeeds
- [ ] No TypeScript errors
- [ ] No console errors/warnings
- [ ] Environment variables set
- [ ] Images optimized
- [ ] Analytics configured
- [ ] Meta tags updated
- [ ] Performance acceptable
- [ ] SEO optimized
- [ ] All features tested

## Resources

- [React Docs](https://react.dev)
- [Next.js 16 Docs](https://nextjs.org/docs)
- [Tailwind CSS v4](https://tailwindcss.com)
- [Framer Motion](https://www.framer.com/motion)
- [shadcn/ui](https://ui.shadcn.com)
- [TypeScript Handbook](https://www.typescriptlang.org/docs)

## Getting Help

1. Check the README.md for overview
2. Review SETUP.md for project structure
3. Check FEATURES.md for usage
4. Look at component props above
5. Search component code for examples
6. Check Framer Motion docs for animations
7. Review Tailwind docs for styling

## Code Style

- Use TypeScript for type safety
- Use semantic HTML elements
- Use design tokens for colors
- Prefer flexbox for layouts
- Use Framer Motion for animations
- Add `displayName` to memo'd components
- Keep components focused and small
- Document complex logic
