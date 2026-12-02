import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react'
import { onAuthStateChanged, signInWithPopup, signOut, type User } from 'firebase/auth'
import { collection, doc, getDoc, getDocs, limit, orderBy, query, setDoc } from 'firebase/firestore'
import { auth, db, googleProvider } from '../firebase/config'
import { MANDATORY, SCORING, TASKS } from './data'
import type { ScoreRow, TaskState } from './types'

type Tasks = Record<string, TaskState>
const empty = (): Tasks => Object.fromEntries(TASKS.map(t => [t.id, { solved: false, hints: 0, wrong: 0, score: 0 }]))
const titleOf = (percent: number, hints: number) =>
  percent === 100 && hints === 0 ? 'Мастер реконструкции' :
  percent === 100 ? 'Хранитель архива' :
  percent >= 50 ? 'Знаток эпохи' : 'Исследователь противоречий'

interface Ctx {
  user: User | null
  loading: boolean
  tasks: Tasks
  board: ScoreRow[]
  total: number
  percent: number
  hints: number
  title: string
  login: () => Promise<void>
  logout: () => void
  hint: (id: string) => void
  wrong: (id: string) => void
  solve: (id: string) => void
}
const C = createContext<Ctx>(null as unknown as Ctx)
export const useGame = () => useContext(C)

export function GameProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)
  const [tasks, setTasks] = useState<Tasks>(empty)
  const [board, setBoard] = useState<ScoreRow[]>([])

  const loadBoard = useCallback(async () => {
    const q = query(collection(db, 'scores'), orderBy('score', 'desc'), limit(20))
    const snap = await getDocs(q)
    setBoard(snap.docs.map(d => ({ uid: d.id, ...(d.data() as Omit<ScoreRow, 'uid'>) })))
  }, [])

  useEffect(() => onAuthStateChanged(auth, async u => {
    setUser(u); setLoading(true)
    if (u) {
      await setDoc(doc(db, 'users', u.uid), { name: u.displayName ?? 'Исследователь', email: u.email ?? '', updatedAt: Date.now() }, { merge: true })
      const p = await getDoc(doc(db, 'progress', u.uid))
      setTasks(p.exists() ? { ...empty(), ...(p.data().tasks as Tasks) } : empty())
    } else setTasks(empty())
    await loadBoard()
    setLoading(false)
  }), [loadBoard])

  const persist = useCallback(async (next: Tasks) => {
    if (!user) return
    const solved = MANDATORY.filter(id => next[id].solved).length
    const percent = Math.round((solved / MANDATORY.length) * 100)
    const hints = Object.values(next).reduce((s, t) => s + t.hints, 0)
    const total = Object.values(next).reduce((s, t) => s + t.score, 0)
    await setDoc(doc(db, 'progress', user.uid), { tasks: next }, { merge: true })
    await setDoc(doc(db, 'scores', user.uid), {
      name: user.displayName ?? 'Исследователь', score: total, percent, hints,
      title: titleOf(percent, hints), updatedAt: Date.now(),
    }, { merge: true })
    await loadBoard()
  }, [user, loadBoard])

  const mutate = useCallback((id: string, fn: (t: TaskState) => TaskState) => {
    setTasks(prev => { const next = { ...prev, [id]: fn(prev[id]) }; void persist(next); return next })
  }, [persist])

  const hint = useCallback((id: string) => mutate(id, t => ({ ...t, hints: t.hints + 1 })), [mutate])
  const wrong = useCallback((id: string) => mutate(id, t => ({ ...t, wrong: t.wrong + 1 })), [mutate])
  const solve = useCallback((id: string) => mutate(id, t => {
    if (t.solved) return t
    const raw = SCORING.solve + (t.hints === 0 ? SCORING.solo : 0) - SCORING.hint * t.hints - SCORING.wrong * t.wrong
    return { ...t, solved: true, score: Math.max(0, raw) }
  }), [mutate])

  const login = useCallback(async () => { await signInWithPopup(auth, googleProvider) }, [])
  const logout = useCallback(() => { void signOut(auth) }, [])

  const solved = MANDATORY.filter(id => tasks[id].solved).length
  const percent = Math.round((solved / MANDATORY.length) * 100)
  const hints = Object.values(tasks).reduce((s, t) => s + t.hints, 0)
  const total = Object.values(tasks).reduce((s, t) => s + t.score, 0)

  return (
    <C.Provider value={{ user, loading, tasks, board, total, percent, hints, title: titleOf(percent, hints), login, logout, hint, wrong, solve }}>
      {children}
    </C.Provider>
  )
}