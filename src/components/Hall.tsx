import { useState } from 'react'
import { BOOKS, HALLS, PAINTINGS, TASKS } from '../game/data'
import { useGame } from '../game/store'
import type { HallId } from '../game/types'
import BookPanel from './Book'
import Inspect from './Inspect'
import SmartImg from './SmartImg'
import { TASK_COMPONENTS } from './Tasks'

export default function Hall({ id, go }: { id: HallId; go: (h: HallId) => void }) {
  const g = useGame()
  const pics = PAINTINGS.filter(p => p.hall === id)
  const books = BOOKS.filter(b => b.hall === id)
  const tasks = TASKS.filter(t => t.hall === id)
  const done = tasks.filter(t => t.mandatory).every(t => g.tasks[t.id].solved)
  const [inspect, setInspect] = useState<string | null>(null)
  const [book, setBook] = useState<{ id: string; page: number } | null>(null)
  const [task, setTask] = useState<string | null>(null)
  const idx = HALLS.findIndex(h => h.id === id)
  const next = HALLS[idx + 1]?.id
  const Active = task ? TASK_COMPONENTS[TASKS.find(t => t.id === task)!.kind] : null

  return (
    <section className={`hall ${done ? 'lit' : ''}`}>
      <header className="hall-head">
        <span className="overline">Зал {id}</span>
        <h2>{HALLS[idx].theme}</h2>
      </header>
      <div className="wall">
        {pics.map(p => (
          <button key={p.id} className="frame" onClick={() => setInspect(p.id)}>
            <SmartImg src={p.file} alt={p.title} className="frame-img" label={p.title} />
            <span className="frame-cap">{p.author}</span>
          </button>
        ))}
      </div>
      <div className="shelf">
        {books.map(b => <button key={b.id} className="book-spine" onClick={() => setBook({ id: b.id, page: 0 })}>📕 {b.title}</button>)}
      </div>
      <div className="objects">
        {tasks.map(t => (
          <button key={t.id} className={`object ${g.tasks[t.id].solved ? 'done' : ''}`} onClick={() => setTask(t.id)}>
            <span className="object-icon">{t.kind === 'memo' ? '🂠' : t.kind === 'records' ? '◉' : t.kind === 'codelock' ? '⚿' : t.kind === 'final' ? '▦' : '✎'}</span>
            <span>{t.name}</span>
          </button>
        ))}
        {next && (
          <button className={`door ${done ? 'open' : ''}`} onClick={() => done && go(next)} aria-label="Проход">
            {done ? '🚪' : '🔒'} <span>Зал {next}</span>
          </button>
        )}
      </div>
      {inspect && <Inspect p={PAINTINGS.find(p => p.id === inspect)!} onClose={() => setInspect(null)} onBook={(bid, page) => { setInspect(null); setBook({ id: bid, page }) }} />}
      {book && <BookPanel book={BOOKS.find(b => b.id === book.id)!} page={book.page} onClose={() => setBook(null)} />}
      {task && Active && (
        <div className="modal" onClick={() => setTask(null)}>
          <div className="task-modal" onClick={e => e.stopPropagation()}>
            <Active />
            <button className="icon-btn" onClick={() => setTask(null)} aria-label="Закрыть">✕</button>
          </div>
        </div>
      )}
    </section>
  )
}