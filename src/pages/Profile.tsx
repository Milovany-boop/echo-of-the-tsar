import { useGame } from '../game/store'
import { TASKS, MANDATORY } from '../game/data'

// Русские названия заданий (мемо — как есть, разминка)
const TASK_NAMES: Record<string, string> = Object.fromEntries(
  TASKS.map(t => [t.id, t.kind === 'memo' ? 'Мемо (разминка)' : t.name])
)

export default function Profile() {
  const g = useGame()
  const solvedCount = MANDATORY.filter(id => g.tasks[id].solved).length
  const myRank = g.board.findIndex(r => r.uid === g.user?.uid) + 1
  const leader = g.board[0]

  return (
    <section className="container">
      <div className="section-head">
        <span className="overline">личный кабинет</span>
        <h2>{g.user?.displayName ?? 'Исследователь'}</h2>
      </div>

      {/* Личный рекорд */}
      <div className="profile-hero">
        <span className="profile-avatar">{(g.user?.displayName ?? 'И')[0]}</span>
        <div className="profile-hero-info">
          <b>{g.title}</b>
          <span>{g.user?.email ?? ''}</span>
        </div>
        <div className="profile-record">
          <b>{g.total}</b>
          <span>
            {myRank > 0 ? `место №${myRank} в таблице` : 'в таблице пока нет'}
            {leader && leader.uid !== g.user?.uid ? ` · рекорд: ${leader.score}` : ' · ваш рекорд'}
          </span>
        </div>
      </div>

      {/* Общая статистика */}
      <div className="profile-stats">
        <div className="profile-stat"><span className="profile-stat-label">Баллы</span><span className="profile-stat-value">{g.total}</span></div>
        <div className="profile-stat"><span className="profile-stat-label">Пройдено</span><span className="profile-stat-value">{g.percent}%</span></div>
        <div className="profile-stat"><span className="profile-stat-label">Подсказки</span><span className="profile-stat-value">{g.hints}</span></div>
        <div className="profile-stat"><span className="profile-stat-label">Задания</span><span className="profile-stat-value">{solvedCount}/{MANDATORY.length}</span></div>
      </div>

      {/* Список заданий по-русски */}
      <div className="section-head"><h2>Задания</h2></div>
      <div className="profile-tasks">
        {TASKS.map(t => {
          const st = g.tasks[t.id]
          return (
            <div key={t.id} className={`profile-task ${st.solved ? 'solved' : ''}`}>
              <span className="profile-task-name">{TASK_NAMES[t.id]}{t.mandatory ? '' : ' · необязательное'}</span>
              <span className="profile-task-status">{st.solved ? `+${st.score}` : '—'}</span>
              <span className="profile-task-hints">{st.hints > 0 ? `${st.hints} подск.` : ''}</span>
            </div>
          )
        })}
      </div>

      {/* Прогресс по залам */}
      <div className="section-head"><h2>Прогресс по залам</h2></div>
      <div className="profile-halls">
        {(['I', 'II', 'III', 'IV', 'V'] as const).map(hall => {
          const hallTasks = TASKS.filter(t => t.hall === hall && t.mandatory)
          const done = hallTasks.filter(t => g.tasks[t.id].solved).length
          const pct = hallTasks.length ? Math.round((done / hallTasks.length) * 100) : 0
          return (
            <div key={hall} className="profile-hall">
              <span>Зал {hall}</span>
              <div className="profile-hall-bar"><div className="profile-hall-fill" style={{ width: `${pct}%` }} /></div>
              <span>{done}/{hallTasks.length}</span>
            </div>
          )
        })}
      </div>
    </section>
  )
}