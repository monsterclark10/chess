# Chess Analysis Frontend

A modern, interactive chess analysis UI built with React, TypeScript, and Vite. Connects to a backend API to provide chess position analysis with multiple depth levels and analysis styles.

## Features

- **Interactive Chessboard**: Drag-and-drop piece movement with legal move validation
- **FEN Input**: Paste FEN notation to load custom positions
- **Analysis Styles**: Choose from calm, tactical, aggressive, or punishing-impulsivity analysis
- **Depth Control**: Adjust analysis depth (1-20) and MultiPV (1-3)
- **Real-time Results**: Displays best moves, scores, candidate moves, and explanations
- **Evaluation Bar**: Visual representation of position evaluation
- **Position History**: Automatic localStorage-backed history with one-click loading
- **Responsive Design**: Works on desktop and tablet layouts
- **Performance Metrics**: Shows request latency for each analysis

## Prerequisites

- Node.js 18+ 
- Backend running at `http://localhost:3001` (see Backend Integration below)

## Installation

\`\`\`bash
git clone <repo>
cd chess-analysis-frontend
npm install
\`\`\`

## Running Locally

\`\`\`bash
# Development server (http://localhost:3000)
npm run dev

# Production build
npm run build

# Preview production build
npm run preview

# Type checking
npm run lint
\`\`\`

## Backend Integration

The app expects a backend at `http://localhost:3001/move` that accepts:

\`\`\`json
POST /move
Content-Type: application/json

{
  "fen": "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1",
  "style": "calm",
  "depth": 10,
  "multipv": 1
}
\`\`\`

Expected response:

\`\`\`json
{
  "bestMove": "e2e4",
  "score": 40,
  "candidateMoves": [
    { "move": "e2e4", "score": 40 },
    { "move": "d2d4", "score": 35 }
  ],
  "explanation": "e2e4 is the most popular opening move..."
}
\`\`\`

### Environment Variables

Set `VITE_API_BASE_URL` to override the backend URL (default: `http://localhost:3001`):

\`\`\`bash
VITE_API_BASE_URL=https://api.example.com npm run dev
\`\`\`

## Testing

### Manual UI Test Checklist

1. **Board Interaction**
   - [ ] Drag a piece on the board
   - [ ] Verify legal moves are allowed, illegal moves rejected
   - [ ] Board updates after move

2. **FEN Input**
   - [ ] Paste a valid FEN into the textarea
   - [ ] Board updates to show new position
   - [ ] Invalid FEN shows error

3. **Analysis**
   - [ ] Click "Analyze" button (ensure backend is running)
   - [ ] Results appear in Analysis panel
   - [ ] Latency is displayed (e.g., "Response time: 245ms")

4. **Controls**
   - [ ] Adjust depth and MultiPV sliders
   - [ ] Change analysis style dropdown
   - [ ] Click "Cancel" during analysis (if it takes time)

5. **History**
   - [ ] Make several moves or load FENs
   - [ ] History panel shows recent positions
   - [ ] Click a history entry to reload position
   - [ ] Refresh page—history persists

### Backend Test (curl)

\`\`\`bash
# Test the backend endpoint
curl -X POST http://localhost:3001/move \
  -H "Content-Type: application/json" \
  -d '{
    "fen": "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1",
    "style": "calm",
    "depth": 10,
    "multipv": 1
  }'
\`\`\`

### Backend Test (PowerShell)

\`\`\`powershell
$body = @{
    fen = "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1"
    style = "calm"
    depth = 10
    multipv = 1
} | ConvertTo-Json

Invoke-RestMethod `
  -Uri "http://localhost:3001/move" `
  -Method POST `
  -Headers @{ "Content-Type" = "application/json" } `
  -Body $body
\`\`\`

## Project Structure

\`\`\`
src/
├── main.tsx                 # App entry point
├── App.tsx                  # Main layout & state management
├── components/
│   ├── ChessBoard.tsx       # Board wrapper
│   ├── ControlsPanel.tsx    # FEN, style, depth, multipv, analyze
│   ├── AnalysisPanel.tsx    # Results display
│   └── HistoryPanel.tsx     # Position history
├── lib/
│   ├── api.ts               # Backend client + types
│   └── format.ts            # Score formatting, color helpers
└── styles/
    └── index.css            # Tailwind + custom styles
\`\`\`

## Architecture

- **Component-driven**: Reusable, type-safe components with React Hooks
- **Fetch API**: Native request cancellation via `AbortController`
- **localStorage**: Persists history and UI preferences
- **Tailwind CSS**: Utility-first styling with responsive design
- **TypeScript**: Full type safety with strict mode

## Accessibility

- Semantic HTML with ARIA labels
- Keyboard-navigable controls
- High-contrast text and interactive elements
- Screen reader support for analysis results

## Performance

- Lazy-loaded history and analysis panels
- Debounced FEN input
- Minimal re-renders with React hooks
- Asset and bundle optimization via Vite

## License

MIT
