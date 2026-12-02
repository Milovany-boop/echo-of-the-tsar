import { BOOKS, PAINT_BOOKS } from '../game/data'
import type { Painting } from '../game/types'
import SmartImg from './SmartImg'

export default function Inspect({ p, onClose, onBook }: { p: Painting; onClose: () => void; onBook: (id: string, page: number) => void }) {
  const links = PAINT_BOOKS[p.id] ?? []
  return (
    <div className="modal" onClick={onClose}>
      <figure className="inspect" onClick={e => e.stopPropagation()}>
        <SmartImg src={p.file} alt={p.title} className="inspect-img" label={p.title} />
        <figcaption>
          <b>{p.title}</b>
          <span>{p.author}</span>
          <div className="inspect-books">
            {links.map(l => {
              const b = BOOKS.find(x => x.id === l.book)!
              return <button key={l.book} className="book-spine" onClick={() => onBook(l.book, l.page)}>📖 {b.title}</button>
            })}
          </div>
          <button className="icon-btn" onClick={onClose} aria-label="Закрыть">✕</button>
        </figcaption>
      </figure>
    </div>
  )
}