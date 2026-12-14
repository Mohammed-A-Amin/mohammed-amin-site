import { useState } from 'react'
import CardThumbnail from './CardThumbnail'
import Modal from './Modal'
import useStarReveal from './useStarReveal'
import { toEmbedUrl } from '../utils'

export type Film = {
  title: string
  description?: string
  year?: string
  isNew?: boolean
  thumbnail?: string
  videoUrl?: string // YouTube/Vimeo URL
}

export default function FilmCard({ f }: { f: Film }) {
  const [open, setOpen] = useState(false)
  const reveal = useStarReveal(`film-color:${f.title}`)
  const embed = f.videoUrl ? toEmbedUrl(f.videoUrl) : null

  return (
    <>
      <button
        type="button"
        className="card film-card grid-item six"
        onPointerEnter={reveal.revealOnHover}
        onFocus={reveal.revealFromCenter}
        onClick={() => {
          reveal.revealFromCenter()
          setOpen(true)
        }}
      >
        <CardThumbnail src={f.thumbnail} reveal={reveal} />
        <div className="card-body">
          <div className="card-meta-row">
            <div className="card-meta-left">
              {f.year && <span className="eyebrow">{f.year}</span>}
              {f.isNew && <span className="new-badge">New</span>}
            </div>
            <span className="card-arrow" aria-hidden>Play</span>
          </div>
          <h3>{f.title}</h3>
          {f.description && <p>{f.description}</p>}
        </div>
      </button>
      <Modal open={open} onClose={() => setOpen(false)}>
        {embed ? <iframe src={embed} title={f.title} allow="autoplay; fullscreen; picture-in-picture" allowFullScreen /> : <div style={{ padding: 20 }}>No video URL provided.</div>}
      </Modal>
    </>
  )
}
