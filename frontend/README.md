# Syntrace - Code Execution Visualizer

**X-ray vision for your code** - A modern, professional developer tool that helps you understand how your code executes line by line.

## 🎯 Overview

Syntrace is an interactive code execution visualizer built with Next.js, React, and Tailwind CSS. It provides real-time visualization of code execution flow, variable state tracking, and step-by-step execution control.

## ✨ Features

### Core Functionality
- **Code Editor** - Monaco-style editor with syntax highlighting and language selection (Python/JavaScript)
- **Execution Timeline** - Visual timeline showing each execution step with line numbers and code snippets
- **Variable Tracker** - Real-time monitoring of variable states and value changes
- **Auto-play Mode** - Automatically step through execution with configurable playback speed
- **Step-by-step Control** - Click on timeline steps to jump to specific points in execution
- **Export Traces** - Download execution traces as JSON for analysis

### Technical Features
- Dark theme inspired by VS Code, Linear, and Vercel
- Smooth animations powered by Framer Motion
- Responsive layout (desktop, tablet, mobile)
- Professional blue-to-cyan gradient color scheme
- Real-time variable history tracking with sparkline visualization
- Status indicators for variable state changes (created, modified, deleted)

## 📐 Layout

The application uses a responsive 3-panel grid layout:

```
┌─────────────────────────────────────────────────┐
│              Syntrace Header                    │
├──────────────────┬──────────────┬──────────────┤
│                  │              │              │
│  Code Editor     │  Execution   │  Variable    │
│  (40%)           │  Timeline    │  States      │
│                  │  (30%)       │  (30%)       │
│                  │              │              │
├──────────────────┴──────────────┴──────────────┤
│           Status Bar                           │
└──────────────────────────────────────────────────┘
```

## 🎨 Design System

**Color Palette:**
- Primary: Blue gradient (#3b82f6 → #2563eb)
- Accent: Cyan (#06b6d4)
- Background: Deep dark (#0f172a)
- Cards: Dark slate (#1e293b)
- Text: White/Gray-400

**Typography:**
- Font: Fira Code (monospace)
- Geist (sans-serif)

**Components:**
- Smooth 200ms transitions
- Subtle box shadows
- 8px border radius for cards
- 4px for buttons

## 🚀 Getting Started

### Installation

```bash
# Clone or download the project
cd syntrace

# Install dependencies
npm install

# Run development server
npm run dev
```

Visit `http://localhost:3000` in your browser.

### Usage

1. **Load Code** - Paste your code or use the pre-loaded factorial example
2. **Select Language** - Choose Python or JavaScript from the dropdown
3. **Run Analysis** - Click "Run Analysis" to start execution
4. **Explore** - Use auto-play or click steps to navigate through execution
5. **Adjust Speed** - Use the speed slider from 🐢 to 🐰

## 🏗️ Project Structure

```
├── app/
│   ├── page.tsx              # Main application page
│   ├── layout.tsx            # Root layout with metadata
│   └── globals.css           # Design tokens and global styles
│
├── components/
│   ├── header.tsx            # Header with controls
│   ├── code-editor.tsx       # Code input panel
│   ├── execution-timeline.tsx # Timeline visualization
│   ├── variable-tracker.tsx  # Variable state display
│   ├── status-bar.tsx        # Footer status bar
│   └── ui/                   # shadcn/ui components
│
├── lib/
│   └── execution-engine.ts   # Code execution simulator
│
└── hooks/
    └── use-mobile.tsx        # Mobile detection hook
```

## 🔧 Technology Stack

- **Framework:** Next.js 16 with TypeScript
- **Styling:** Tailwind CSS v4
- **Animations:** Framer Motion
- **Icons:** Lucide React
- **Components:** shadcn/ui
- **Runtime:** React 19

## 📊 Sample Execution

The demo includes a factorial function simulation:

```python
def factorial(n):
    if n == 0:
        return 1
    return n * factorial(n-1)

result = factorial(5)  # Returns 120
```

The visualizer traces through:
1. Function calls and parameters
2. Condition checks
3. Recursive calls
4. Variable updates
5. Return values

## ⚙️ Configuration

### Design Tokens
Modify `app/globals.css` to customize:
- Color scheme
- Typography
- Border radius
- Spacing

### Execution Engine
Extend `lib/execution-engine.ts` to support:
- Additional languages
- More complex code patterns
- Custom execution logic

## 🎬 Interactive Features

- **Auto-play Toggle** - Start/stop automatic execution
- **Speed Control** - Adjust playback from 0.5x to 2x
- **Step Clicking** - Jump to any execution step
- **Variable Hover** - See variable history on hover
- **Timeline Hover** - Highlight execution context
- **Smooth Transitions** - 200ms easing on all interactions

## 📱 Responsive Design

- **Desktop:** Full 3-panel layout
- **Tablet:** Stacked vertical layout
- **Mobile:** Single column with accordion sections

## 🛠️ Development

### Adding New Languages
1. Update the language selector in `code-editor.tsx`
2. Add sample code for the language
3. Extend `execution-engine.ts` with parsing logic

### Customizing Colors
Edit the `.dark` theme in `app/globals.css`:
```css
--primary: oklch(0.52 0.212 262.7);  /* Blue */
--accent: oklch(0.55 0.191 197);     /* Cyan */
```

## 🚀 Deployment

Deploy to Vercel with one click:
```bash
vercel deploy
```

Or build for static hosting:
```bash
npm run build
npm run start
```

## 📝 Notes

- Currently simulates factorial execution for demo purposes
- Can be extended with real code execution engines
- Browser-based execution for security
- No server-side code execution

## 🎓 Future Enhancements

- [ ] Support for more programming languages
- [ ] Real code execution with sandboxing
- [ ] Breakpoints and conditional stepping
- [ ] Call stack visualization
- [ ] Memory allocation tracking
- [ ] Performance metrics
- [ ] Collaboration features
- [ ] Code sharing and comparison

## 📄 License

Created with v0 for Vercel
