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
          <Button   onClick={onNext}>Next Puzzle</Button>
          <Button   onClick={onBack}>Menu</Button>
        </div>
      </Card>
    </div>
  );
};
