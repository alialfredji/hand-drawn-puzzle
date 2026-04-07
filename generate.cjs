const fs = require('fs');
const path = require('path');

const src = path.join(__dirname, 'src');

const write = (file, content) => {
  fs.mkdirSync(path.dirname(path.join(src, file)), { recursive: true });
  fs.writeFileSync(path.join(src, file), content.trim() + '\n');
};

// --- PUZZLES ---
const computeClues = (line) => {
  const clues = [];
  let count = 0;
  for (let i = 0; i < line.length; i++) {
    if (line[i]) {
      count++;
    } else if (count > 0) {
      clues.push(count);
      count = 0;
    }
  }
  if (count > 0) clues.push(count);
  return clues.length ? clues : [0];
};

const makePuzzle = (id, title, difficulty, grid) => {
  const solution = grid.map(r => r.split('').map(c => c === '1'));
  const size = solution.length;
  const rowClues = solution.map(computeClues);
  const colClues = [];
  for (let c = 0; c < size; c++) {
    const col = solution.map(r => r[c]);
    colClues.push(computeClues(col));
  }
  return { id, title, difficulty, size, solution, rowClues, colClues };
};

const puzzles = [
  makePuzzle('e1', 'Heart', 'easy', ['01010','11111','11111','01110','00100']),
  makePuzzle('e2', 'Smiley', 'easy', ['11111','10101','11111','10001','11111']),
  makePuzzle('e3', 'Arrow', 'easy', ['00100','00110','11111','00110','00100']),
  makePuzzle('e4', 'Cup', 'easy', ['11100','11110','11110','01100','00000']),
  makePuzzle('e5', 'Tree', 'easy', ['00100','01110','11111','00100','00100']),
  makePuzzle('e6', 'Fish', 'easy', ['01000','11110','01111','11110','01000']),
  makePuzzle('e7', 'House', 'easy', ['00100','01110','11111','01110','01110']),
  makePuzzle('e8', 'Star', 'easy', ['00100','01110','11111','01110','10001']),
  makePuzzle('m1', 'Duck', 'medium', ['0011100000','0110010000','0111110000','0011111110','0001111110','0000111100','0000000000','0000000000','0000000000','0000000000']),
  makePuzzle('m2', 'Boat', 'medium', ['0000100000','0000110000','0000111000','0000111100','0000111110','0111111111','0011111110','0001111100','0000000000','0000000000']),
  makePuzzle('m3', 'Sword', 'medium', ['0000000011','0000000111','0000001100','0000011000','0000110000','0001100000','0011000000','1100000000','1000000000','0000000000']),
  makePuzzle('m4', 'Glasses', 'medium', ['0000000000','0111001110','1000110001','1000110001','0111001110','0000000000','0000000000','0000000000','0000000000','0000000000']),
  makePuzzle('m5', 'Mushroom', 'medium', ['0000110000','0001111000','0011111100','0111111110','1111111111','0000110000','0000110000','0000110000','0000110000','0000000000']),
  makePuzzle('h1', 'Cat', 'hard', ['0010000100','0011001100','0011111100','0110110110','0111111110','0111111110','0011111100','0001111000','0000110000','0000000000']),
  makePuzzle('h2', 'Skull', 'hard', ['0001111000','0011111100','0111111110','0101111010','0101111010','0111111110','0011111100','0001001000','0001111000','0000000000']),
];

const puzzleFile = `export interface Puzzle {
  id: string;
  title: string;
  difficulty: 'easy' | 'medium' | 'hard';
  size: number;
  solution: boolean[][];
  rowClues: number[][];
  colClues: number[][];
}

export const puzzles: Puzzle[] = ${JSON.stringify(puzzles, null, 2)};
`;
write('puzzles.ts', puzzleFile);

// --- HOOKS ---
write('hooks/useNonogram.ts', `
import { useReducer, useEffect } from 'react';
import { Puzzle } from '../puzzles';

export type CellState = 'empty' | 'filled' | 'marked';

export interface NonogramState {
  puzzle: Puzzle | null;
  grid: CellState[][];
  history: CellState[][][];
  solved: boolean;
  errors: number;
  hintsUsed: number;
  moves: number;
}

type Action = 
  | { type: 'LOAD_PUZZLE'; puzzle: Puzzle }
  | { type: 'TOGGLE_CELL'; r: number; c: number; mode: 'fill' | 'mark' }
  | { type: 'UNDO' }
  | { type: 'RESET' }
  | { type: 'HINT' }
  | { type: 'CHECK' };

const createEmptyGrid = (size: number): CellState[][] => 
  Array(size).fill(null).map(() => Array(size).fill('empty'));

const checkSolved = (grid: CellState[][], solution: boolean[][]) => {
  for (let r = 0; r < grid.length; r++) {
    for (let c = 0; c < grid[r].length; c++) {
      const isFilled = grid[r][c] === 'filled';
      const shouldBeFilled = solution[r][c];
      if (isFilled !== shouldBeFilled) return false;
    }
  }
  return true;
};

const reducer = (state: NonogramState, action: Action): NonogramState => {
  switch (action.type) {
    case 'LOAD_PUZZLE':
      return {
        puzzle: action.puzzle,
        grid: createEmptyGrid(action.puzzle.size),
        history: [],
        solved: false,
        errors: 0,
        hintsUsed: 0,
        moves: 0
      };
    case 'TOGGLE_CELL': {
      if (!state.puzzle || state.solved) return state;
      const { r, c, mode } = action;
      const current = state.grid[r][c];
      let next: CellState = 'empty';
      
      if (mode === 'fill') {
        next = current === 'filled' ? 'empty' : 'filled';
      } else {
        next = current === 'marked' ? 'empty' : 'marked';
      }
      
      if (current === next) return state;
      
      const newGrid = state.grid.map((row, i) => 
        i === r ? row.map((cell, j) => j === c ? next : cell) : row
      );
      
      return {
        ...state,
        grid: newGrid,
        history: [...state.history, state.grid],
        moves: state.moves + 1,
        solved: checkSolved(newGrid, state.puzzle.solution)
      };
    }
    case 'UNDO': {
      if (state.history.length === 0 || state.solved) return state;
      const prev = state.history[state.history.length - 1];
      return {
        ...state,
        grid: prev,
        history: state.history.slice(0, -1)
      };
    }
    case 'RESET': {
      if (!state.puzzle) return state;
      return {
        ...state,
        grid: createEmptyGrid(state.puzzle.size),
        history: [],
        solved: false,
        errors: 0,
        hintsUsed: 0,
        moves: 0
      };
    }
    case 'HINT': {
      if (!state.puzzle || state.solved || state.hintsUsed >= 3) return state;
      
      // Find an empty/marked cell that should be filled
      const emptyCorrect = [];
      for (let r = 0; r < state.puzzle.size; r++) {
        for (let c = 0; c < state.puzzle.size; c++) {
          if (state.grid[r][c] !== 'filled' && state.puzzle.solution[r][c]) {
            emptyCorrect.push({r, c});
          }
        }
      }
      
      if (emptyCorrect.length === 0) return state;
      
      const pick = emptyCorrect[Math.floor(Math.random() * emptyCorrect.length)];
      const newGrid = state.grid.map((row, i) => 
        i === pick.r ? row.map((cell, j) => j === pick.c ? 'filled' : cell) : row
      );
      
      return {
        ...state,
        grid: newGrid,
        history: [...state.history, state.grid],
        hintsUsed: state.hintsUsed + 1,
        moves: state.moves + 1,
        solved: checkSolved(newGrid, state.puzzle.solution)
      };
    }
    default:
      return state;
  }
};

export const useNonogram = () => {
  const [state, dispatch] = useReducer(reducer, {
    puzzle: null,
    grid: [],
    history: [],
    solved: false,
    errors: 0,
    hintsUsed: 0,
    moves: 0
  });
  
  // Local storage persistence
  useEffect(() => {
    const saved = localStorage.getItem('nonogram-progress');
    if (saved && !state.puzzle) {
      try {
        const parsed = JSON.parse(saved);
        // Note: this simple logic assumes we only save solved status, not full grid for simplicity
        // Just for demo, we'll implement fully later if needed.
      } catch (e) {}
    }
  }, []);

  return { state, dispatch };
};
`);

// --- COMPONENTS ---
write('components/NonogramGrid.tsx', `
import React, { useState, useEffect } from 'react';
import { Puzzle } from '../puzzles';
import { CellState } from '../hooks/useNonogram';

interface Props {
  puzzle: Puzzle;
  grid: CellState[][];
  onToggle: (r: number, c: number, mode: 'fill' | 'mark') => void;
  inputMode: 'fill' | 'mark';
}

export const NonogramGrid: React.FC<Props> = ({ puzzle, grid, onToggle, inputMode }) => {
  const [isMouseDown, setIsMouseDown] = useState(false);
  const [currentMode, setCurrentMode] = useState<'fill'|'mark'>('fill');

  useEffect(() => {
    const handleMouseUp = () => setIsMouseDown(false);
    window.addEventListener('mouseup', handleMouseUp);
    return () => window.removeEventListener('mouseup', handleMouseUp);
  }, []);

  const handleCellDown = (r: number, c: number, e: React.MouseEvent | React.TouchEvent) => {
    e.preventDefault();
    setIsMouseDown(true);
    let mode = inputMode;
    if (e.type === 'mousedown' && (e as React.MouseEvent).button === 2) {
      mode = 'mark';
    }
    setCurrentMode(mode);
    onToggle(r, c, mode);
  };

  const handleCellEnter = (r: number, c: number) => {
    if (isMouseDown) {
      onToggle(r, c, currentMode);
    }
  };

  return (
    <div className="nonogram-board">
      <div className="empty-corner" />
      <div className="col-clues" style={{ gridTemplateColumns: \`repeat(\${puzzle.size}, 1fr)\` }}>
        {puzzle.colClues.map((clues, c) => (
          <div key={c} className="clue-group col-group">
            {clues.map((num, i) => <span key={i}>{num}</span>)}
          </div>
        ))}
      </div>
      
      <div className="row-clues" style={{ gridTemplateRows: \`repeat(\${puzzle.size}, 1fr)\` }}>
        {puzzle.rowClues.map((clues, r) => (
          <div key={r} className="clue-group row-group">
            {clues.map((num, i) => <span key={i}>{num}</span>)}
          </div>
        ))}
      </div>
      
      <div 
        className="grid-cells" 
        style={{ 
          gridTemplateColumns: \`repeat(\${puzzle.size}, 1fr)\`,
          gridTemplateRows: \`repeat(\${puzzle.size}, 1fr)\`
        }}
        onContextMenu={e => e.preventDefault()}
      >
        {grid.map((row, r) => row.map((cell, c) => (
          <div
            key={\`\${r}-\${c}\`}
            className={\`cell \${cell}\`}
            onMouseDown={(e) => handleCellDown(r, c, e)}
            onMouseEnter={() => handleCellEnter(r, c)}
            onTouchStart={(e) => handleCellDown(r, c, e)}
          >
            {cell === 'marked' && <span className="mark-x">✕</span>}
          </div>
        )))}
      </div>
    </div>
  );
};
`);

write('components/PuzzleSelector.tsx', `
import React from 'react';
import { puzzles, Puzzle } from '../puzzles';
import { Card, Badge } from 'sketchbook-ui';

interface Props {
  onSelect: (p: Puzzle) => void;
  completedIds: string[];
}

export const PuzzleSelector: React.FC<Props> = ({ onSelect, completedIds }) => {
  return (
    <div className="puzzle-selector">
      <h1 className="title">Sketch Nonogram</h1>
      <p className="subtitle">Select a puzzle to start</p>
      
      <div className="puzzle-grid">
        {puzzles.map(p => {
          const isDone = completedIds.includes(p.id);
          return (
            <div key={p.id} onClick={() => onSelect(p)} className="puzzle-card-wrap">
              <Card className={\`puzzle-card \${isDone ? 'completed' : ''}\`}>
                <div className="card-content">
                  <h3>{p.title}</h3>
                  <div className="meta">
                    <Badge variant={p.difficulty === 'easy' ? 'success' : p.difficulty === 'medium' ? 'warning' : 'error'}>
                      {p.difficulty}
                    </Badge>
                    <span>{p.size}x{p.size}</span>
                  </div>
                  {isDone && <div className="done-mark">✓</div>}
                </div>
              </Card>
            </div>
          );
        })}
      </div>
    </div>
  );
};
`);

write('components/GameControls.tsx', `
import React from 'react';
import { Button } from 'sketchbook-ui';

interface Props {
  onUndo: () => void;
  onReset: () => void;
  onHint: () => void;
  onBack: () => void;
  inputMode: 'fill' | 'mark';
  setInputMode: (m: 'fill' | 'mark') => void;
  moves: number;
  hintsUsed: number;
  canUndo: boolean;
}

export const GameControls: React.FC<Props> = ({
  onUndo, onReset, onHint, onBack, inputMode, setInputMode, moves, hintsUsed, canUndo
}) => {
  return (
    <div className="game-controls">
      <div className="top-bar">
        <Button variant="ghost" onClick={onBack}>← Back</Button>
        <span className="stats">Moves: {moves} | Hints: {hintsUsed}/3</span>
      </div>
      
      <div className="actions">
        <div className="mode-toggle">
          <Button 
            variant={inputMode === 'fill' ? 'primary' : 'outline'} 
            onClick={() => setInputMode('fill')}
          >
            ⬛ Fill
          </Button>
          <Button 
            variant={inputMode === 'mark' ? 'primary' : 'outline'} 
            onClick={() => setInputMode('mark')}
          >
            ❌ Mark
          </Button>
        </div>
        
        <div className="tools">
          <Button variant="outline" onClick={onUndo} disabled={!canUndo}>Undo</Button>
          <Button variant="outline" onClick={onHint} disabled={hintsUsed >= 3}>Hint</Button>
          <Button variant="outline" onClick={onReset}>Reset</Button>
        </div>
      </div>
    </div>
  );
};
`);

write('components/WinScreen.tsx', `
import React from 'react';
import { Card, Button } from 'sketchbook-ui';

interface Props {
  moves: number;
  hints: number;
  onNext: () => void;
  onBack: () => void;
}

export const WinScreen: React.FC<Props> = ({ moves, hints, onNext, onBack }) => {
  return (
    <div className="win-overlay">
      <Card className="win-card">
        <h2>Puzzle Solved! 🎉</h2>
        <p>Awesome job!</p>
        <div className="win-stats">
          <p>Moves: {moves}</p>
          <p>Hints used: {hints}</p>
        </div>
        <div className="win-actions">
          <Button variant="primary" onClick={onNext}>Next Puzzle</Button>
          <Button variant="outline" onClick={onBack}>Menu</Button>
        </div>
      </Card>
    </div>
  );
};
`);

// --- APP & MAIN ---
write('App.tsx', `
import React, { useState, useEffect } from 'react';
import { PuzzleSelector } from './components/PuzzleSelector';
import { NonogramGrid } from './components/NonogramGrid';
import { GameControls } from './components/GameControls';
import { WinScreen } from './components/WinScreen';
import { useNonogram } from './hooks/useNonogram';
import { puzzles, Puzzle } from './puzzles';
import './App.css';

type View = 'menu' | 'playing' | 'won';

function App() {
  const [view, setView] = useState<View>('menu');
  const [inputMode, setInputMode] = useState<'fill'|'mark'>('fill');
  const { state, dispatch } = useNonogram();
  
  // Load completed from local storage
  const [completed, setCompleted] = useState<string[]>([]);
  useEffect(() => {
    const saved = localStorage.getItem('nonogram-completed');
    if (saved) setCompleted(JSON.parse(saved));
  }, []);

  useEffect(() => {
    if (state.solved && view === 'playing') {
      setTimeout(() => setView('won'), 500);
      if (state.puzzle && !completed.includes(state.puzzle.id)) {
        const next = [...completed, state.puzzle.id];
        setCompleted(next);
        localStorage.setItem('nonogram-completed', JSON.stringify(next));
      }
    }
  }, [state.solved, view]);

  const handleSelect = (p: Puzzle) => {
    dispatch({ type: 'LOAD_PUZZLE', puzzle: p });
    setView('playing');
  };

  const handleNext = () => {
    if (!state.puzzle) return;
    const idx = puzzles.findIndex(p => p.id === state.puzzle!.id);
    const next = puzzles[(idx + 1) % puzzles.length];
    handleSelect(next);
  };

  return (
    <div className="app-container">
      {view === 'menu' && (
        <PuzzleSelector onSelect={handleSelect} completedIds={completed} />
      )}
      
      {(view === 'playing' || view === 'won') && state.puzzle && (
        <div className="game-view">
          <GameControls 
            onUndo={() => dispatch({ type: 'UNDO' })}
            onReset={() => dispatch({ type: 'RESET' })}
            onHint={() => dispatch({ type: 'HINT' })}
            onBack={() => setView('menu')}
            inputMode={inputMode}
            setInputMode={setInputMode}
            moves={state.moves}
            hintsUsed={state.hintsUsed}
            canUndo={state.history.length > 0}
          />
          
          <div className="board-container">
            <NonogramGrid 
              puzzle={state.puzzle}
              grid={state.grid}
              onToggle={(r, c, mode) => dispatch({ type: 'TOGGLE_CELL', r, c, mode })}
              inputMode={inputMode}
            />
          </div>
          
          {view === 'won' && (
            <WinScreen 
              moves={state.moves} 
              hints={state.hintsUsed} 
              onNext={handleNext}
              onBack={() => setView('menu')}
            />
          )}
        </div>
      )}
    </div>
  );
}

export default App;
`);

write('main.tsx', `
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { SketchProvider } from 'sketchbook-ui';
import 'sketchbook-ui/style.css';
import './index.css';
import App from './App.tsx';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <SketchProvider>
      <App />
    </SketchProvider>
  </StrictMode>,
);
`);

// --- CSS ---
write('index.css', `
:root {
  --bg-color: #fdf8f0;
  --text-color: #1a1a1a;
  --accent-color: #4a90d9;
  --cell-filled: #2c2c2c;
  --cell-marked: #e05c5c;
  --cell-hint: #6db36d;
  --grid-border: #c8b89a;
  --font-heading: 'Caveat', cursive;
  --font-body: system-ui, -apple-system, sans-serif;
}

html, body {
  margin: 0;
  padding: 0;
  background-color: var(--bg-color);
  color: var(--text-color);
  font-family: var(--font-body);
  scroll-behavior: smooth;
  -webkit-touch-callout: none;
  user-select: none;
}

* {
  box-sizing: border-box;
}

h1, h2, h3, .clue-group {
  font-family: var(--font-heading);
}
`);

write('App.css', `
.app-container {
  max-width: 1024px;
  margin: 0 auto;
  padding: 1rem;
  min-height: 100vh;
}

/* Selector */
.title {
  font-size: 3rem;
  text-align: center;
  margin-bottom: 0.5rem;
}
.subtitle {
  text-align: center;
  margin-bottom: 2rem;
  opacity: 0.8;
}
.puzzle-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(250px, 1fr));
  gap: 1.5rem;
}
.puzzle-card-wrap {
  cursor: pointer;
  transition: transform 0.2s;
}
.puzzle-card-wrap:hover {
  transform: translateY(-4px);
}
.puzzle-card {
  height: 100%;
}
.puzzle-card.completed {
  background-color: #f0f7f0;
}
.card-content {
  padding: 1rem;
  position: relative;
}
.meta {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-top: 1rem;
}
.done-mark {
  position: absolute;
  top: 1rem;
  right: 1rem;
  font-family: var(--font-heading);
  font-size: 2rem;
  color: #4caf50;
  font-weight: bold;
}

/* Controls */
.game-controls {
  margin-bottom: 2rem;
}
.top-bar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1rem;
}
.stats {
  font-family: var(--font-heading);
  font-size: 1.25rem;
}
.actions {
  display: flex;
  flex-wrap: wrap;
  gap: 1rem;
  justify-content: space-between;
}
.mode-toggle, .tools {
  display: flex;
  gap: 0.5rem;
}

/* Board */
.board-container {
  display: flex;
  justify-content: center;
  overflow-x: auto;
  padding-bottom: 2rem;
}

.nonogram-board {
  display: grid;
  grid-template-columns: auto auto;
  grid-template-rows: auto auto;
  gap: 2px;
  background-color: var(--grid-border);
  padding: 4px;
  border-radius: 8px;
  border: 2px solid var(--text-color);
  touch-action: none;
}

.empty-corner {
  background-color: var(--bg-color);
}

.col-clues {
  display: grid;
  background-color: var(--bg-color);
}
.row-clues {
  display: grid;
  background-color: var(--bg-color);
}

.clue-group {
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: clamp(0.9rem, 2.5vw, 1.25rem);
  font-weight: 600;
}
.col-group {
  flex-direction: column;
  justify-content: flex-end;
  padding-bottom: 4px;
}
.row-group {
  justify-content: flex-end;
  padding-right: 8px;
  gap: 6px;
}

.grid-cells {
  display: grid;
  background-color: var(--grid-border);
  gap: 1px;
}

.cell {
  background-color: #fff;
  width: clamp(28px, 8vw, 44px);
  height: clamp(28px, 8vw, 44px);
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: background-color 0.15s ease;
}

.cell:nth-child(5n) {
  border-right: 1px solid var(--text-color);
}
/* This requires a bit more complex logic for grouping but 1px gap works mostly */

.cell.filled {
  background-color: var(--cell-filled);
}
.cell.marked {
  background-color: #fff;
}
.mark-x {
  color: var(--cell-marked);
  font-size: clamp(1rem, 4vw, 1.5rem);
  font-family: sans-serif;
  pointer-events: none;
}

/* Win overlay */
.win-overlay {
  position: fixed;
  inset: 0;
  background: rgba(253, 248, 240, 0.9);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 100;
}
.win-card {
  text-align: center;
  padding: 2rem;
  max-width: 90vw;
  width: 400px;
}
.win-card h2 {
  font-size: 3rem;
  margin-top: 0;
  color: var(--accent-color);
}
.win-stats {
  font-family: var(--font-heading);
  font-size: 1.5rem;
  margin: 1.5rem 0;
}
.win-actions {
  display: flex;
  gap: 1rem;
  justify-content: center;
}
`);
