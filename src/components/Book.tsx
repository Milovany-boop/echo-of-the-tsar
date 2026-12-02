import { useState } from 'react'
import type { Book } from '../game/types'

export default function BookPanel({ book, page, onClose }: { book: Book; page: number; onClose: () => void }) {
  const [p, setP] = useState(page)
  const last = book.pages.length - 1
  return (
    <div className="modal" onClick={onClose}>
      <div className="book" onClick={e => e.stopPropagation()}>
        <header className="book-head">
          <b>{book.title}</b>
          <span>{book.author}{book.draft ? ' · черновик' : ''}</span>
          <button className="icon-btn" onClick={onClose} aria-label="Закрыть">✕</button>
        </header>
        {book.src ? (
          <iframe className="book-frame" src={book.src} title={book.title} />
        ) : (
          <>
            <div className="book-page">
              <h4>{book.pages[p]?.heading}</h4>
              {book.pages[p]?.lines.map((l, i) => <p key={i}>{l}</p>)}
            </div>
            <footer className="book-nav">
              <button className="icon-btn" disabled={p === 0} onClick={() => setP(p - 1)} aria-label="Назад">‹</button>
              <span>{p + 1} / {last + 1}</span>
              <button className="icon-btn" disabled={p === last} onClick={() => setP(p + 1)} aria-label="Вперёд">›</button>
            </footer>
          </>
        )}
      </div>
    </div>
  )
}