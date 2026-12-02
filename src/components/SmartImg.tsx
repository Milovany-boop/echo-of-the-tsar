import { useState } from 'react'

interface Props { src: string; alt: string; className?: string; label?: string }

export default function SmartImg({ src, alt, className = '', label }: Props) {
  const [err, setErr] = useState(false)
  if (err) {
    return <div className={`img-fallback ${className}`} role="img" aria-label={alt}><span>{label ?? alt}</span></div>
  }
  return <img className={className} src={src} alt={alt} loading="lazy" onError={() => setErr(true)} />
}