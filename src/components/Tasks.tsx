import { useMemo, useState, type DragEvent } from 'react'
import { HINTS, PAINTINGS, SCORING, TASKS } from '../game/data'
import { useGame } from '../game/store'
import type { TaskDef } from '../game/types'
import AudioPlayer from './AudioPlayer'
import SmartImg from './SmartImg'

const drag = (id: string) => (e: DragEvent) => e.dataTransfer.setData('text/plain', id)
const drop = (fn: (id: string) => void) => (e: DragEvent) => { e.preventDefault(); fn(e.dataTransfer.getData('text/plain')) }

export function TaskShell({ task, children }: { task: TaskDef; children: React.ReactNode }) {
  const g = useGame()
  const st = g.tasks[task.id]
  const [open, setOpen] = useState(false)
  const hints = HINTS[task.id] ?? []
  return (
    <div className={`task ${st.solved ? 'done' : ''}`}>
      <header className="task-head">
        <b>{task.name}</b>
        <span className="task-obj">{task.object}</span>
        {task.maxHint > 0 && (
          <button className="hint-seal" onClick={() => setOpen(o => !o)} aria-label="Подсказка">?</button>
        )}
      </header>
      {open && (
        <div className="hints">
          {hints.slice(0, task.maxHint).map((h, i) => (
            <div key={i} className="hint-row">
              {i < st.hints ? <span>{h}</span> : (
                <button className="chip" onClick={() => g.hint(task.id)}>уровень {i + 1} · −{SCORING.hint}</button>
              )}
            </div>
          ))}
        </div>
      )}
      {children}
      {st.solved && <span className="task-score">+{st.score}</span>}
    </div>
  )
}

export function Memo() {
  const g = useGame()
  const cards = useMemo(() => PAINTINGS.slice(0, 24).map(p => p.id).flatMap(id => [id, id]).sort(() => Math.random() - 0.5), [])
  const [open, setOpen] = useState<number[]>([])
  const [matched, setMatched] = useState<string[]>([])
  const [moves, setMoves] = useState(30)
  const flip = (i: number) => {
    if (open.includes(i) || matched.includes(cards[i]) || open.length === 2) return
    const next = [...open, i]
    setOpen(next)
    if (next.length === 2) {
      setMoves(m => m - 1)
      if (cards[next[0]] === cards[next[1]]) {
        const m = [...matched, cards[next[0]]]
        setMatched(m); setOpen([])
        if (m.length === 12) g.solve('t_memo')
      } else setTimeout(() => setOpen([]), 700)
    }
  }
  return (
    <TaskShell task={TASKS[0]}>
      <div className="memo-grid">
        {cards.map((id, i) => (
          <button key={i} className={`memo-card ${open.includes(i) || matched.includes(id) ? 'up' : ''}`} onClick={() => flip(i)}>
            {open.includes(i) || matched.includes(id) ? <SmartImg src={PAINTINGS.find(p => p.id === id)!.file} alt="" className="memo-img" /> : '♛'}
          </button>
        ))}
      </div>
      <span className="memo-moves">ходы: {moves}</span>
      {moves <= 0 && !g.tasks.t_memo.solved && <button className="chip" onClick={() => { setMoves(30); setMatched([]); setOpen([]) }}>заново</button>}
    </TaskShell>
  )
}

export function Captions() {
  const g = useGame()
  const pics = PAINTINGS.filter(p => p.hall === 'I')
  const [placed, setPlaced] = useState<Record<string, string>>({})
  const used = Object.values(placed)
  const check = (next: Record<string, string>) => {
    if (Object.keys(next).length < pics.length) { setPlaced(next); return }
    const ok = pics.every(p => next[p.id] === p.id)
    if (ok) { setPlaced(next); g.solve('t_captions') } else { g.wrong('t_captions'); setPlaced({}) }
  }
  return (
    <TaskShell task={TASKS[1]}>
      <div className="cap-grid">
        {pics.map(p => (
          <div key={p.id} className="cap-frame" onDragOver={e => e.preventDefault()} onDrop={drop(id => check({ ...placed, [p.id]: id }))}>
            <SmartImg src={p.file} alt={p.title} className="cap-img" label={p.title} />
            <div className="cap-slot">{placed[p.id] ? PAINTINGS.find(x => x.id === placed[p.id])!.title : '…'}</div>
          </div>
        ))}
      </div>
      <div className="bank">
        {pics.filter(p => !used.includes(p.id)).map(p => (
          <span key={p.id} className="chip drag" draggable onDragStart={drag(p.id)}>{p.author} · {p.title}</span>
        ))}
      </div>
    </TaskShell>
  )
}

export function Authors() {
  const g = useGame()
  const groups = [
    { key: 'tolstoy', pics: ['p-36', 'p-35'], answer: 'Толстой' },
    { key: 'ostrovsky', pics: ['p-43'], answer: 'Островский', given: true },
    { key: 'karamzin', pics: ['p-01', 'p-02', 'p-04'], answer: 'Карамзин' },
  ]
  const [val, setVal] = useState<Record<string, string>>({ ostrovsky: 'Островский' })
  const check = (next: Record<string, string>) => {
    setVal(next)
    if (groups.every(gr => next[gr.key])) {
      if (groups.every(gr => next[gr.key] === gr.answer)) g.solve('t_authors')
      else { g.wrong('t_authors'); setVal({ ostrovsky: 'Островский' }) }
    }
  }
  return (
    <TaskShell task={TASKS[2]}>
      <div className="split">
        {groups.map(gr => (
          <div key={gr.key} className="split-area" onDragOver={e => e.preventDefault()} onDrop={drop(name => check({ ...val, [gr.key]: name }))}>
            <div className="split-pics">{gr.pics.map(id => <SmartImg key={id} src={PAINTINGS.find(p => p.id === id)!.file} alt="" className="split-img" />)}</div>
            <div className="split-name">{val[gr.key] ?? '…'}</div>
          </div>
        ))}
      </div>
      <div className="bank">
        {['Толстой', 'Карамзин'].filter(n => !Object.values(val).includes(n)).map(n => (
          <span key={n} className="chip drag" draggable onDragStart={drag(n)}>{n}</span>
        ))}
      </div>
    </TaskShell>
  )
}

const WORDS = [
  { id: 'd1', row: 0, col: 2, dir: 'd', answer: 'КАРАМЗИН', clue: 'Историк, автор «Истории государства Российского»' },
  { id: 'a1', row: 1, col: 1, dir: 'a', answer: 'САЛОС', clue: 'Юродивый из Пскова, обличавший царя' },
  { id: 'a2', row: 2, col: 2, dir: 'a', answer: 'РЕПНИН', clue: 'Князь, пронзённый жезлом на пиру' },
  { id: 'a3', row: 4, col: 2, dir: 'a', answer: 'МАЛЮТА', clue: 'Опричник, душащий бояр' },
  { id: 'a4', row: 6, col: 2, dir: 'a', answer: 'ИВАН', clue: 'Царь, чьё имя носит эта эпоха' }
]

export function Crossword() {
  const g = useGame()
  const cells = useMemo(() => {
    const m: Record<string, string> = {}
    WORDS.forEach(w => w.answer.split('').forEach((ch, i) => {
      const r = w.dir === 'a' ? w.row : w.row + i
      const c = w.dir === 'a' ? w.col + i : w.col
      m[`${r}-${c}`] = ch
    }))
    return m
  }, [])
  const [val, setVal] = useState<Record<string, string>>({})
  const set = (k: string, ch: string) => {
    const next = { ...val, [k]: ch.toUpperCase().slice(-1) }
    setVal(next)
    if (Object.keys(cells).every(k => next[k])) {
      const ok = WORDS.every(w => w.answer.split('').every((ch, i) => {
        const r = w.dir === 'a' ? w.row : w.row + i
        const c = w.dir === 'a' ? w.col + i : w.col
        return next[`${r}-${c}`] === ch
      }))
      if (ok) g.solve('t_crossword'); else { g.wrong('t_crossword'); setVal({}) }
    }
  }
  return (
    <TaskShell task={TASKS[3]}>
      <div className="cross-layout">
        <div className="cross">
          {Array.from({ length: 8 }).map((_, r) => ( 
            <div key={r} className="cross-row">
              {Array.from({ length: 8 }).map((_, c) => { 
                const k = `${r}-${c}`
                return cells[k] ? <input key={c} className="cross-cell" maxLength={1} value={val[k] ?? ''} onChange={e => set(k, e.target.value)} /> : <span key={c} className="cross-blank" />
              })}
            </div>
          ))}
        </div>
        <ul className="clues">{WORDS.map(w => <li key={w.id}>{w.dir === 'a' ? '→' : '↓'} {w.clue}</li>)}</ul>
      </div>
    </TaskShell>
  )
}

function Insert({ task, lines, bank }: { task: TaskDef; lines: string[]; bank: string[] }) {
  const g = useGame()
  const gaps = useMemo(() => lines.flatMap(l => [...l.matchAll(/\{\{([а-яА-ЯёЁa-zA-Z0-9]+)\}\}/g)].map(m => m[1])), [lines])
  const [val, setVal] = useState<Record<number, string>>({})
  const [selected, setSelected] = useState<string | null>(null)

  const fill = (idx: number, word: string) => {
    const next = { ...val, [idx]: word }
    setVal(next)
    setSelected(null)
    if (gaps.every((_, i) => next[i])) {
      if (gaps.every((w, i) => next[i] === w)) g.solve(task.id)
      else { g.wrong(task.id); setVal({}) }
    }
  }

  const clear = (idx: number) => {
    const next = { ...val }
    delete next[idx]
    setVal(next)
  }

  let gi = 0
  return (
    <TaskShell task={task}>
      <div className="insert">
        {lines.map((l, li) => {
          const parts = l.split(/(\{\{[а-яА-ЯёЁa-zA-Z0-9]+\}\})/g)
          return (
            <p key={li}>
              {parts.map((part, pi) => {
                const m = part.match(/^\{\{([а-яА-ЯёЁa-zA-Z0-9]+)\}\}$/)
                if (!m) return <span key={pi}>{part}</span>
                const idx = gi++
                return (
                  <span key={pi} className="gap-wrap">
                    <button
                      className={`gap ${val[idx] ? 'filled' : ''}`}
                      onClick={() => {
                        if (val[idx]) clear(idx)
                        else if (selected) fill(idx, selected)
                      }}
                    >
                      {val[idx] ?? '___'}
                    </button>
                  </span>
                )
              })}
            </p>
          )
        })}
      </div>
      <div className="bank">
        {bank.filter(w => !Object.values(val).includes(w)).map(w => (
          <button
            key={w}
            className={`chip ${selected === w ? 'on' : ''}`}
            onClick={() => setSelected(selected === w ? null : w)}
          >
            {w}
          </button>
        ))}
      </div>
      {selected && <p className="insert-hint">Нажми на пустое поле, чтобы вставить «{selected}»</p>}
    </TaskShell>
  )
}

export const Ballad = () => <Insert task={TASKS[4]} lines={[
  'Да здравствует во веки наш православный {{царь}}!',
  'Да презрит, как измену, бесстыдной лести {{глас}}!',
  'Личины ж не надену я в мой последний {{час}}!»',
  'Он молвил и ногами {{личину}} растоптал;',
  'Из рук его на землю звенящий {{кубок}} пал…',
]} bank={['царь', 'глас', 'час', 'личину', 'кубок', 'меч', 'пиры']} />

export const Monument = () => <Insert task={TASKS[6]} lines={[
  'Среди фигур нижнего яруса — иерей {{Сильвестр}},',
  'царица {{Анастасия}} и окольничий {{Адашев}}.',
]} bank={['Сильвестр', 'Анастасия', 'Адашев', 'Малюта', 'Филипп']} />

export function CodeLock() {
  const g = useGame()
  const reel = ['p-18', 'p-20', 'p-19', 'p-21', 'p-46', 'p-23']
  const [pos, setPos] = useState([0, 0, 0])
  const turn = (i: number, d: number) => setPos(p => p.map((v, j) => j === i ? (v + d + reel.length) % reel.length : v))
  const tryLock = () => {
    const shown = pos.map(i => reel[i])
    if (['p-20', 'p-21', 'p-23'].every(id => shown.includes(id))) g.solve('t_codelock')
    else { g.wrong('t_codelock'); setPos([0, 0, 0]) }
  }
  return (
    <TaskShell task={TASKS[5]}>
      <div className="lock">
        {pos.map((p, i) => (
          <div key={i} className="reel">
            <button className="icon-btn" onClick={() => turn(i, -1)} aria-label="Вверх">▲</button>
            <SmartImg src={PAINTINGS.find(x => x.id === reel[p])!.file} alt="" className="reel-img" />
            <button className="icon-btn" onClick={() => turn(i, 1)} aria-label="Вниз">▼</button>
          </div>
        ))}
      </div>
      <button className="lock-plate" onClick={tryLock} aria-label="Замок">⚿</button>
    </TaskShell>
  )
}

export function Records() {
  const g = useGame()
  const discs = [
    { id: 'oprichnik', file: 'audio/oprichnik.mp3', cap: 'Пластинка I' },
    { id: 'boris', file: 'audio/boris.mp3', cap: 'Пластинка II' },
    { id: 'kalashnikov', file: 'audio/kalashnikov.mp3', cap: 'Пластинка III' },
  ]
  const sleeves = [
    { id: 'oprichnik', sym: '⚔', book: 'b_libretto_oprichnik' },
    { id: 'boris', sym: '♛', book: 'b_libretto_boris' },
    { id: 'kalashnikov', sym: '⚖', book: 'b_libretto_kalashnikov' },
  ]
  const [placed, setPlaced] = useState<Record<string, string>>({})
  const check = (next: Record<string, string>) => {
    setPlaced(next)
    if (sleeves.every(s => next[s.id])) {
      if (sleeves.every(s => next[s.id] === s.id)) g.solve('t_records')
      else { g.wrong('t_records'); setPlaced({}) }
    }
  }
  return (
    <TaskShell task={TASKS[7]}>
      <div className="sleeves">
        {sleeves.map(s => (
          <div key={s.id} className="sleeve" onDragOver={e => e.preventDefault()} onDrop={drop(id => check({ ...placed, [s.id]: id }))}>
            <span className="sleeve-sym">{s.sym}</span>
            <span className="sleeve-disc">{placed[s.id] ? '◉' : '○'}</span>
          </div>
        ))}
      </div>
      <div className="bank">
        {discs.filter(d => !Object.values(placed).includes(d.id)).map(d => (
          <span key={d.id} className="chip drag" draggable onDragStart={drag(d.id)}>◉ {d.cap}</span>
        ))}
      </div>
      <div className="grid-audio">
        {discs.map(d => <AudioPlayer key={d.id} file={d.file} caption={d.cap} />)}
      </div>
    </TaskShell>
  )
}

export function FinalWall() {
  const g = useGame()
  const frags = [
    { id: 'a1', area: 'image', triple: 'A', label: 'Репин · царь с сыном' },
    { id: 'a2', area: 'text', triple: 'A', label: 'Карамзин · удар посохом' },
    { id: 'a3', area: 'context', triple: 'A', label: '1581 · гибель царевича' },
    { id: 'b1', area: 'image', triple: 'B', label: 'Маковский · Репнин на пиру' },
    { id: 'b2', area: 'text', triple: 'B', label: 'Толстой · «личины не надену»' },
    { id: 'b3', area: 'context', triple: 'B', label: 'опричный пир · отказ от личины' },
    { id: 'c1', area: 'image', triple: 'C', label: 'Геллер · Салос' },
    { id: 'c2', area: 'text', triple: 'C', label: 'Карамзин · подвиг Салоса' },
    { id: 'c3', area: 'context', triple: 'C', label: 'Псков 1570 · обличение' },
  ]
  const areas = ['image', 'text', 'context']
  const [placed, setPlaced] = useState<Record<string, string>>({})
  const [links, setLinks] = useState<string[]>([])
  const [sel, setSel] = useState<string | null>(null)
  const place = (area: string, id: string) => {
    const f = frags.find(x => x.id === id)!
    if (f.area !== area) { g.wrong('t_final'); return }
    const next = { ...placed, [id]: area }
    setPlaced(next)
    if (frags.every(fr => next[fr.id]) && links.length === 3) g.solve('t_final')
  }
  const click = (id: string) => {
    if (!placed[id]) return
    if (!sel) { setSel(id); return }
    const a = frags.find(x => x.id === sel)!, b = frags.find(x => x.id === id)!
    if (a.triple === b.triple && a.area !== b.area) {
      const nl = [...links, a.triple]
      setLinks(nl)
      if (frags.every(fr => placed[fr.id]) && nl.length === 3) g.solve('t_final')
    } else g.wrong('t_final')
    setSel(null)
  }
  return (
    <TaskShell task={TASKS[8]}>
      <div className="final">
        {areas.map(a => (
          <div key={a} className="final-area" onDragOver={e => e.preventDefault()} onDrop={drop(id => place(a, id))}>
            <span className="final-label">{a === 'image' ? 'художественный образ' : a === 'text' ? 'литературный источник' : 'исторический контекст'}</span>
            {frags.filter(f => placed[f.id] === a).map(f => (
              <button key={f.id} className={`chip ${sel === f.id ? 'on' : ''} ${links.includes(f.triple) ? 'linked' : ''}`} onClick={() => click(f.id)}>{f.label}</button>
            ))}
          </div>
        ))}
      </div>
      <div className="bank">
        {frags.filter(f => !placed[f.id]).map(f => (
          <span key={f.id} className="chip drag" draggable onDragStart={drag(f.id)}>{f.label}</span>
        ))}
      </div>
    </TaskShell>
  )
}

export const TASK_COMPONENTS: Record<string, () => React.ReactNode> = {
  memo: Memo, captions: Captions, authors: Authors, crossword: Crossword,
  ballad: Ballad, monument: Monument, codelock: CodeLock, records: Records, final: FinalWall,
}