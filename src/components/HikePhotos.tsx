import { useState } from 'react'
import { ArrowRight } from 'lucide-react'

const photos = [
  {
    title: 'Zion Canyon',
    alt: 'A hiker looking across a canyon from a sunlit sandstone ledge.',
    preview: 'zion.webp',
    original: 'zion.png'
  },
  {
    title: 'Alpine overlook',
    alt: 'A hiker sitting on a green slope above a valley of snowy peaks.',
    preview: 'ridge.webp',
    original: 'pp.png'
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
    original: 'sun.JPG',
    vertical: true
  },
  {
    title: 'Mount Rainier',
    alt: 'Hikers following a mountain trail toward peaks rising through the clouds.',
    preview: 'rainier.webp',
    original: 'rainier.png'
  }
]

function HikePrint({ index }: { index: number }) {
  const photo = photos[index]
  const [loaded, setLoaded] = useState(false)

  return (
    <figure className={photo.vertical ? 'hike-print is-vertical' : 'hike-print'}>
      <a href={`/media/${photo.original}`} target="_blank" rel="noreferrer" title="Open full-size photo in a new tab">
        <img
          src={`/media/hikes/${photo.preview}`}
          alt={photo.alt}
          className={loaded ? 'is-developed' : undefined}
          onLoad={() => setLoaded(true)}
        />
      </a>
      <figcaption>
        <span>{photo.title}</span>
        <span className="hike-frame-count">{index + 1} / {photos.length}</span>
      </figcaption>
    </figure>
  )
}

export default function HikePhotos() {
  const [index, setIndex] = useState(-1)
  const hasPrint = index >= 0

  return (
    <section className="hike-photos" aria-label="Hike photos">
      <button
        type="button"
        className="hike-camera"
        aria-controls="hike-print"
        aria-label={hasPrint ? 'Next photo from the Knight’s camera' : 'See hike photos with the Knight’s camera'}
        onClick={() => setIndex((current) => (current + 1) % photos.length)}
      >
        <span key={index} className={hasPrint ? 'hike-knight just-shot' : 'hike-knight'} aria-hidden>
          <svg className="hike-knight-art" viewBox="52 92 166 300" focusable="false">
            <image href="/media/hikes/knight-poses.png" width="735" height="427" />
          </svg>
          <span className="hike-camera-prop" />
        </span>
        <span className="hike-camera-label">
          {hasPrint ? 'Next photo' : 'See hike photos'} <ArrowRight size={13} aria-hidden />
        </span>
      </button>
      <div id="hike-print" aria-live="polite" aria-atomic="true">
        {hasPrint && <HikePrint key={index} index={index} />}
      </div>
    </section>
  )
}
