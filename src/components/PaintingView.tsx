import { useEffect, useState } from 'react';
import type { Painting } from '../types/painting';

interface Props {
  painting: Painting;
  onClose: () => void;
  onSolve: () => void; // Функция, которая вызовется при решении
}

export function PaintingView({ painting, onClose, onSolve }: Props) {
  const [isSolved, setIsSolved] = useState(false);

  useEffect(() => {
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = 'auto'; };
  }, []);

  const handleHotspotClick = () => {
    setIsSolved(true);
    onSolve(); // Разблокируем следующий зал
  };

  return (
    <div className="painting-modal-overlay" onClick={onClose}>
      <div className="painting-modal-content" onClick={(e) => e.stopPropagation()}>
        <button className="modal-close-btn" onClick={onClose}>×</button>
        
        <div className="modal-image-container">
          <img src={painting.imageUrl} alt={painting.title} className="modal-image" />
          
          {/* Интерактивная точка (Лупа) */}
          {!isSolved && (
            <button 
              className="hotspot" 
              onClick={handleHotspotClick}
              title="Изучить деталь"
            >
              🔍
            </button>
          )}
        </div>

        <div className="modal-info-panel">
          <h2>{painting.title}</h2>
          <p className="modal-author">{painting.author}</p>
          
          <div className={`modal-task-box ${isSolved ? 'solved' : ''}`}>
            <h3>{isSolved ? 'Связь восстановлена!' : 'Задание: Найти скрытую деталь'}</h3>
            <p>
              {isSolved 
                ? 'Вы нашли важную деталь на этой картине. Экспозиция отреагировала на ваши действия, и следующий зал открыт.' 
                : 'Внимательно осмотрите картину. На ней есть деталь, скрытая от беглого взгляда. Найдите её, чтобы восстановить экспозицию.'}
            </p>
            {isSolved && (
              <button className="btn-primary" style={{ marginTop: '20px' }} onClick={onClose}>
                Вернуться в зал
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}