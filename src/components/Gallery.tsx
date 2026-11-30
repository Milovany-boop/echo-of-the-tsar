import { useState } from 'react';
import type { Painting } from '../types/painting';
import paintingsData from '../data/paintings.json';
import '../App.css';

export function Gallery() {
  const [paintings] = useState<Painting[]>(paintingsData as Painting[]);

  return (
    <div className="gallery-grid">
      {paintings.map((painting) => (
        <div key={painting.id} className="painting-card">
          <div className="painting-frame">
            {/* Используем заглушку, если картинки нет физически */}
            <img 
              src={painting.imageUrl} 
              alt={painting.title} 
              className="painting-image"
              onError={(e) => {
                (e.target as HTMLImageElement).src = 'https://via.placeholder.com/400x300/201C19/B08A55?text=Нет+картинки';
              }}
            />
          </div>
          <div className="painting-info">
            <h3 className="painting-title">{painting.title}</h3>
            <p className="painting-author">{painting.author}</p>
          </div>
        </div>
      ))}
    </div>
  );
}