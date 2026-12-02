import SmartImg from '../components/SmartImg'

const DOCS = [
  { file: 'docs/Libreto.html', label: 'Борис Годунов — либретто (Мусоргский)' },
  { file: 'docs/BorisGodunov.pdf', label: 'Борис Годунов — текст (Пушкин)' },
  { file: 'docs/Statia.pdf', label: 'Борис Годунов — статья про песню Варлаама' },
  { file: 'docs/Libretto.pdf', label: 'Купец Калашников — либретто' },
  { file: 'docs/Kupec.pdf', label: 'Купец Калашников — ноты (Рубинштейн)' },
  { file: 'docs/zabil.pdf', label: 'Купец Калашников — текст (Лермонтов 1865)' },
  { file: 'docs/chaikovski.pdf', label: 'Опричник — либретто (Чайковский)' },
  { file: 'docs/OprichnikiNoti.pdf', label: 'Опричник — ноты (Чайковский)' },
  { file: 'docs/textOprichniki.pdf', label: 'Опричник — текст (Лажечников)' },
]

export default function Archive() {
  return (
    <section className="container" style={{ paddingTop: '40px', paddingBottom: '40px' }}>
      <div className="section-head">
        <span className="overline">архивный фонд</span>
        <h2>Материалы вне обязательной партии</h2>
      </div>
      
      <div className="archive-grid">
        {DOCS.map(d => (
          <a key={d.file} className="chip" href={d.file} target="_blank" rel="noreferrer">
            {d.label}
          </a>
        ))}
      </div>

      <div className="archive-media" style={{ marginTop: '30px', display: 'grid', gap: '20px' }}>
        <div>
          <h3 style={{ color: 'var(--gold)', marginBottom: '10px' }}>Портрет А. Г. Рубинштейна</h3>
          <SmartImg src="images/portraits/Portret.jpg" alt="Рубинштейн" className="archive-img" label="Рубинштейн (Репин)" />
        </div>
        
        <div style={{ marginTop: '20px' }}>
          <h3 style={{ color: 'var(--gold)', marginBottom: '10px' }}>Видеофрагменты</h3>
          
          <p style={{ color: 'var(--muted)', marginBottom: '5px' }}>Рубинштейн — Иван Грозный, ор. 79 (фрагмент)</p>
          <video controls preload="metadata" src="video/Rubenshtein.mp4" style={{ width: '100%', borderRadius: '8px', marginBottom: '20px' }} />

          <p style={{ color: 'var(--muted)', marginBottom: '5px' }}>Опричник — опера Чайковского</p>
          <video controls preload="metadata" src="video/Oprichniki.mp4" style={{ width: '100%', borderRadius: '8px', marginBottom: '20px' }} />

          <p style={{ color: 'var(--muted)', marginBottom: '5px' }}>Борис Годунов — Песня Варлаама</p>
          <video controls preload="metadata" src="video/Songs_BorisGodunov.mp4" style={{ width: '100%', borderRadius: '8px' }} />
        </div>
      </div>
    </section>
  )
}