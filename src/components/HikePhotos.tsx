import { useEffect, useRef, useState } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import { ChevronLeft, ChevronRight, X } from 'lucide-react'

export const hikePhotos = [
  {
    title: 'Alpine overlook',
    alt: 'A hiker sitting on a green slope above a valley of snowy peaks.',
    preview: 'ridge.webp',
    original: 'pp.png'
  },
  {
    title: 'Zion Canyon',
    alt: 'A hiker looking across a canyon from a sunlit sandstone ledge.',
    preview: 'zion.webp',
    original: 'zion.png'
  },
  {
    title: 'Snowfield',
    alt: 'A hiker crossing the snow under a low bank of clouds.',
    preview: 'snowfield.webp',
    original: 'snow.png'
  },
  {
    title: 'Last light',
    alt: 'A hiker silhouetted against the last orange light on the horizon.',
    preview: 'dusk.webp',
    original: 'sun.JPG'
  },
  {
    title: 'Mount Rainier',
    alt: 'Hikers following a mountain trail toward peaks rising through the clouds.',
    preview: 'rainier.webp',
    original: 'rainier.png'
  }
]

type GalleryProps = { selected: number; onSelect: (index: number) => void }

export default function HikePhotos({ selected, onSelect }: GalleryProps) {
  const gallery = useRef<HTMLElement>(null)
  const dialog = useRef<HTMLDialogElement>(null)
  const [viewing, setViewing] = useState(false)
  const reducedMotion = useReducedMotion()
  const photo = hikePhotos[selected]
  const expanded = Boolean(photo)

  useEffect(() => {
    if (expanded) gallery.current?.scrollIntoView({ behavior: reducedMotion ? 'instant' : 'smooth', block: 'nearest' })
  }, [expanded, reducedMotion])

  const order = hikePhotos.map((_, i) => i)
  if (photo) {
    order[0] = selected
    order[selected] = 0
  }

  function step(direction: number) {
    onSelect((selected + direction + hikePhotos.length) % hikePhotos.length)
  }

  function openViewer() {
    setViewing(true)
    dialog.current?.showModal()
  }

  return (
    <section ref={gallery} id="hike-gallery" className="hike-gallery" aria-label="Hike photographs" hidden={!expanded}>
      {photo && (
        <div className="hike-mosaic">
          {order.map((index, slot) => {
            const tile = hikePhotos[index]
            const featured = slot === 0
            return (
              <motion.button
                key={tile.preview} type="button" layout={!reducedMotion} layoutDependency={selected}
                transition={{ layout: { duration: 0.34, ease: [0.22, 0.72, 0.25, 1] } }}
                className={featured ? 'hike-tile featured' : 'hike-tile'}
                aria-haspopup={featured ? 'dialog' : undefined}
                aria-label={`${featured ? 'Open full-size photo' : 'Feature photo'}, ${tile.title}`}
                onClick={featured ? openViewer : () => onSelect(index)}
              >
                <span className="hike-emulsion" style={{ animationDelay: `${slot * 85}ms` }}>
                  <img src={`/media/hikes/${tile.preview}`} alt={tile.alt} />
                </span>
              </motion.button>
            )
          })}
        </div>
      )}
      <dialog
        ref={dialog} className="hike-viewer" aria-label="Full-size hike photo"
        onClose={() => setViewing(false)}
        onClick={(event) => { if (event.target === event.currentTarget) dialog.current?.close() }}
        onKeyDown={(event) => {
          if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
            event.preventDefault()
            step(event.key === 'ArrowLeft' ? -1 : 1)
          }
        }}
      >
        <button className="hike-viewer-close" type="button" autoFocus aria-label="Close photo" onClick={() => dialog.current?.close()}>
          <X size={20} aria-hidden />
        </button>
        {viewing && photo && (
          <figure>
            <img src={`/media/${photo.original}`} alt={photo.alt} />
            <figcaption>
              <button type="button" aria-label="Previous photo" onClick={() => step(-1)}><ChevronLeft size={19} aria-hidden /></button>
              <span aria-live="polite">{photo.title} · {selected + 1} / {hikePhotos.length}</span>
              <button type="button" aria-label="Next photo" onClick={() => step(1)}><ChevronRight size={19} aria-hidden /></button>
            </figcaption>
          </figure>
        )}
      </dialog>
    </section>
  )
}
