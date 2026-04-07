import React from 'react';
import { puzzles, type Puzzle } from '../puzzles';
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
              <Card className={`puzzle-card ${isDone ? 'completed' : ''}`}>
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
