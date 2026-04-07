import { useReducer, useEffect } from 'react';
import type { Puzzle } from '../puzzles';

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
        JSON.parse(saved);
        // Note: this simple logic assumes we only save solved status, not full grid for simplicity
        // Just for demo, we'll implement fully later if needed.
      } catch (e) {}
    }
  }, []);

  return { state, dispatch };
};
