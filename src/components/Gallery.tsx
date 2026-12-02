import { useState } from 'react';
import type { Painting } from '../types/painting';
import paintingsData from '../data/paintings.json';
import { PaintingView } from './PaintingView';

export function Gallery({ currentHall, onHallComplete }: { currentHall: string, onHallComplete: () => void }) {
  const paintings = (paintingsData as Painting[]).filter(p => p.roomId === currentHall);
  const [selected, setSelected] = useState<Painting | null>(null);

  return (
    <>
      <div className="gallery-grid">
        {paintings.map((painting) => (
          <div key={painting.id} className="painting-card" onClick={() => setSelected(painting)}>
            <div className="painting-frame">
              <img src={painting.imageUrl} alt={painting.title} className="painting-image" />
            </div>
            <div className="painting-info">
              <h3 className="painting-title">{painting.title}</h3>
              <p className="painting-author">{painting.author}</p>
            </div>
          </div>
        ))}
      </div>

      {selected && (
        <PaintingView 
          painting={selected} 
          onClose={() => setSelected(null)} 
          onSolve={onHallComplete} // Передаем дальше
        />
      )}
    </>
  );
}