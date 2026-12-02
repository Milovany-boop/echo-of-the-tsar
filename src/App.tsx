import { useCallback, useEffect, useState } from 'react'
import Hall from './components/Hall'
import { GameProvider, useGame } from './game/store'
import type { HallId } from './game/types'
import { HALLS, TASKS } from './game/data'
import Archive from './pages/Archive'
import Records from './pages/Records'
import Profile from './pages/Profile'

type Route =
  | { page: 'start' }
  | { page: 'hall'; hall: HallId }
  | { page: 'records' }
  | { page: 'archive' }
  | { page: 'profile' }

const parse = (): Route => {
  const h = window.location.hash.replace(/^#\/?/, '')
  const [p, id] = h.split('/')
  if (p === 'records') return { page: 'records' }
  if (p === 'archive') return { page: 'archive' }
  if (p === 'profile') return { page: 'profile' }
  if (p === 'hall' && id) return { page: 'hall', hall: id as HallId }
  return { page: 'start' }
}

function Shell() {
  const g = useGame()
  const [route, setRoute] = useState<Route>(parse)
  const [showStats, setShowStats] = useState(false)

  useEffect(() => {
    const on = () => { setRoute(parse()); window.scrollTo({ top: 0 }) }
    window.addEventListener('hashchange', on)
    return () => window.removeEventListener('hashchange', on)
  }, [])

  const go = useCallback((r: Route) => {
    window.location.hash =
      r.page === 'start' ? '/' :
      r.page === 'hall' ? `/hall/${r.hall}` :
      `/${r.page}`
    setRoute(r)
    setShowStats(false)
  }, [])

  const hallDone = (id: HallId) =>
    TASKS.filter(t => t.hall === id && t.mandatory).every(t => g.tasks[t.id].solved)
  const unlocked = (i: number) => i === 0 || hallDone(HALLS[i - 1].id)

  // Ключ к обходу TS2367: приводим union к string, чтобы сравнения не «сужались»
  const page = route.page as string

  if (g.loading) return <div className="gate"><span>Загрузка галереи…</span></div>

  if (!g.user) return (
    <div className="gate">
      <div className="gate-card">
        <h1>Эхо царя</h1>
        <p>Галерея «вне времени». Экспозиция потеряла связи — восстанови их.</p>
        <button className="btn-solid" onClick={() => void g.login()}>Войти через Google</button>
      </div>
    </div>
  )

  if (page === 'start') return (
    <div className="start-screen">
      <div className="start-content">
        <button className="start-logo" onClick={() => go({ page: 'start' })}>
          <span className="start-crown">♛</span>
          <h1>Эхо царя</h1>
        </button>
        <p className="start-subtitle">Иван Грозный в эпоху передвижников</p>
        <p className="start-desc">
          Галерея «вне времени». Картины оторваны от текстов, музыка — от либретто.
          Восстанови связи, выполни задания, открой все залы.
        </p>
        <button className="btn-start" onClick={() => go({ page: 'hall', hall: 'I' })}>
          Начать экскурсию
        </button>
        <div className="start-stats">
          <div className="start-stat"><b>{g.total}</b><span>баллов</span></div>
          <div className="start-stat"><b>{g.percent}%</b><span>пройдено</span></div>
          <div className="start-stat"><b>{g.title}</b><span>звание</span></div>
        </div>
      </div>
    </div>
  )

  return (
    <>
      <header className="nav">
        <div className="nav-inner">
          <button className="brand" onClick={() => go({ page: 'start' })}>♛ Эхо царя</button>
          <nav className="nav-links">
            <button
              className={`nav-link ${page === 'start' ? 'active' : ''}`}
              onClick={() => go({ page: 'start' })}
            >
              Главная
            </button>
            {HALLS.map((h, i) => (
              <button
                key={h.id}
                className={`nav-link ${page === 'hall' && route.page === 'hall' && route.hall === h.id ? 'active' : ''}`}
                disabled={!unlocked(i)}
                onClick={() => go({ page: 'hall', hall: h.id })}
              >
                {unlocked(i) ? `Зал ${h.id}` : '🔒'}
              </button>
            ))}
            <button className={`nav-link ${page === 'records' ? 'active' : ''}`} onClick={() => go({ page: 'records' })}>Рекорды</button>
            <button className={`nav-link ${page === 'profile' ? 'active' : ''}`} onClick={() => go({ page: 'profile' })}>Кабинет</button>
            <button className={`nav-link ${page === 'archive' ? 'active' : ''}`} onClick={() => go({ page: 'archive' })}>Архив</button>
          </nav>
          <div className="nav-actions">
            <button className="score-badge" onClick={() => setShowStats(s => !s)}>
              {g.total} баллов · {g.percent}%
            </button>
            <span className="user-chip">{g.user.displayName}</span>
            <button className="icon-btn" onClick={g.logout} aria-label="Выйти">⎋</button>
          </div>
          {showStats && (
            <div className="stats-dropdown">
              <div className="sd-row"><span className="sd-label">Баллы</span><span className="sd-value">{g.total}</span></div>
              <div className="sd-row"><span className="sd-label">Пройдено</span><span className="sd-value">{g.percent}%</span></div>
              <div className="sd-row"><span className="sd-label">Подсказок</span><span className="sd-value">{g.hints}</span></div>
              <div className="sd-row"><span className="sd-label">Звание</span><span className="sd-value">{g.title}</span></div>
            </div>
          )}
        </div>
      </header>
      <main>
        {page === 'hall' && route.page === 'hall' && (
          <Hall id={route.hall} go={h => go({ page: 'hall', hall: h })} />
        )}
        {page === 'records' && <Records />}
        {page === 'profile' && <Profile />}
        {page === 'archive' && <Archive />}
      </main>
    </>
  )
}

export default function App() {
  return <GameProvider><Shell /></GameProvider>
}