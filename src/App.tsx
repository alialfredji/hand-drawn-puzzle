import { useState, useEffect } from 'react';
import { PuzzleSelector } from './components/PuzzleSelector';
import { NonogramGrid } from './components/NonogramGrid';
import { GameControls } from './components/GameControls';
import { WinScreen } from './components/WinScreen';
import { useNonogram } from './hooks/useNonogram';
import { puzzles, type Puzzle } from './puzzles';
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
