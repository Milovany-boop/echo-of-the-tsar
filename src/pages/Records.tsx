import { useGame } from '../game/store'

export default function Records() {
  const g = useGame()
  return (
    <section className="container">
      <div className="section-head">
        <span className="overline">таблица рекордов</span>
        <h2>Рекордсмены</h2>
      </div>
      <table className="board">
        <thead>
          <tr><th>Исследователь</th><th>Баллы</th><th>%</th><th>Подсказки</th><th>Звание</th></tr>
        </thead>
        <tbody>
          {g.board.map(r => (
            <tr key={r.uid} className={r.uid === g.user?.uid ? 'me' : ''}>
              <td>{r.name}</td>
              <td>{r.score}</td>
              <td>{r.percent}</td>
              <td>{r.hints}</td>
              <td>{r.title}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  )
}