import React, { useState, useEffect } from 'react';
import type { Puzzle } from '../puzzles';
import type { CellState } from '../hooks/useNonogram';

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
      <div className="col-clues" style={{ gridTemplateColumns: `repeat(${puzzle.size}, 1fr)` }}>
        {puzzle.colClues.map((clues, c) => (
          <div key={c} className="clue-group col-group">
            {clues.map((num, i) => <span key={i}>{num}</span>)}
          </div>
        ))}
      </div>
      
      <div className="row-clues" style={{ gridTemplateRows: `repeat(${puzzle.size}, 1fr)` }}>
        {puzzle.rowClues.map((clues, r) => (
          <div key={r} className="clue-group row-group">
            {clues.map((num, i) => <span key={i}>{num}</span>)}
          </div>
        ))}
      </div>
      
      <div 
        className="grid-cells" 
        style={{ 
          gridTemplateColumns: `repeat(${puzzle.size}, 1fr)`,
          gridTemplateRows: `repeat(${puzzle.size}, 1fr)`
        }}
        onContextMenu={e => e.preventDefault()}
      >
        {grid.map((row, r) => row.map((cell, c) => (
          <div
            key={`${r}-${c}`}
            className={`cell ${cell}`}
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
