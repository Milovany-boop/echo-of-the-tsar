import { useEffect, useRef, useState } from 'react'

function fmt(s: number) {
  if (!isFinite(s)) return '0:00'
  const m = Math.floor(s / 60)
  const ss = Math.floor(s % 60)
  return `${m}:${ss.toString().padStart(2, '0')}`
}

export default function AudioPlayer({ file, caption }: { file: string; caption: string }) {
  const ref = useRef<HTMLAudioElement>(null)
  const [playing, setPlaying] = useState(false)
  const [t, setT] = useState(0)
  const [dur, setDur] = useState(0)
  const [vol, setVol] = useState(0.9)
  const [err, setErr] = useState(false)

  useEffect(() => {
    const a = ref.current
    if (!a) return
    a.volume = 0.9
    const onTime = () => setT(a.currentTime)
    const onMeta = () => setDur(a.duration)
    const onPlay = () => setPlaying(true)
    const onPause = () => setPlaying(false)
    const onErr = () => setErr(true)
    a.addEventListener('timeupdate', onTime)
    a.addEventListener('loadedmetadata', onMeta)
    a.addEventListener('play', onPlay)
    a.addEventListener('pause', onPause)
    a.addEventListener('error', onErr)
    return () => {
      a.removeEventListener('timeupdate', onTime)
      a.removeEventListener('loadedmetadata', onMeta)
      a.removeEventListener('play', onPlay)
      a.removeEventListener('pause', onPause)
      a.removeEventListener('error', onErr)
    }
  }, [])

  const toggle = () => {
    const a = ref.current
    if (!a) return
    if (a.paused) a.play().catch(() => setErr(true)); else a.pause()
  }

  return (
    <div className="aplayer">
      <audio ref={ref} src={file} preload="metadata" />
      <div className="aplayer-cap">
        <span className={`dot ${playing ? 'playing' : ''}`} />
        <span>{caption}</span>
      </div>
      {err ? (
        <span className="aplayer-err">Файл не найден — проверь public/audio.</span>
      ) : (
        <div className="aplayer-row">
          <button className="icon-btn" onClick={toggle} aria-label={playing ? 'Пауза' : 'Играть'}>
            {playing ? '❚❚' : '▶'}
          </button>
          <span className="aplayer-time">{fmt(t)} / {fmt(dur)}</span>
          <input className="aplayer-seek" type="range" min={0} max={dur || 0} step={0.1} value={t}
            onChange={e => { const a = ref.current; if (a) a.currentTime = Number(e.target.value) }}
            aria-label="Перемотка" />
          <input className="aplayer-vol" type="range" min={0} max={1} step={0.01} value={vol}
            onChange={e => { const v = Number(e.target.value); setVol(v); const a = ref.current; if (a) a.volume = v }}
            aria-label="Громкость" />
        </div>
      )}
    </div>
  )
}