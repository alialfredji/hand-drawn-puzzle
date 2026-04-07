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
        <Button onClick={onBack}>← Back</Button>
        <span className="stats">Moves: {moves} | Hints: {hintsUsed}/3</span>
      </div>
      
      <div className="actions">
        <div className="mode-toggle">
          <Button 
            className={inputMode === 'fill' ? 'active-mode' : ''}
            onClick={() => setInputMode('fill')}
          >
            ⬛ Fill
          </Button>
          <Button 
            className={inputMode === 'mark' ? 'active-mode' : ''}
            onClick={() => setInputMode('mark')}
          >
            ❌ Mark
          </Button>
        </div>
        
        <div className="tools">
          <Button onClick={onUndo} disabled={!canUndo}>Undo</Button>
          <Button onClick={onHint} disabled={hintsUsed >= 3}>Hint</Button>
          <Button onClick={onReset}>Reset</Button>
        </div>
      </div>
    </div>
  );
};
