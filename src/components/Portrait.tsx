import { useEffect, useRef, useState } from 'react'
import { useReducedMotion } from 'framer-motion'

const WIDTH = 400
const HEIGHT = 448
const CELL_SIZE = 8
const COLUMNS = Math.ceil(WIDTH / CELL_SIZE)
const REVEAL_DURATION = 880
const FEATHER = 0.14
const STAR_WINDOW = 0.085
const SESSION_KEY = 'homepage-portrait-color'
const CENTER = { x: WIDTH / 2, y: HEIGHT * 0.44 }

type Point = { x: number; y: number }
type Reveal = 'monochrome' | Point | 'color'

const tiles = Array.from({ length: COLUMNS * Math.ceil(HEIGHT / CELL_SIZE) }, (_, index) => {
  const x = index % COLUMNS * CELL_SIZE
  const y = Math.floor(index / COLUMNS) * CELL_SIZE
  const scatter = Math.sin((index + 1) * 91.37) * 7156.81

  return {
    x,
    y,
    variation: scatter - Math.floor(scatter),
    sparkle: index * 97 % 191 < 5
  }
})

function timeTiles(origin: Point) {
  const farthest = Math.hypot(Math.max(origin.x, WIDTH - origin.x), Math.max(origin.y, HEIGHT - origin.y))

  return tiles.map((tile) => {
    const x = tile.x + CELL_SIZE / 2
    const y = tile.y + CELL_SIZE / 2
    const distance = Math.hypot(x - origin.x, y - origin.y) / farthest
    return { ...tile, revealAt: 0.75 * distance + 0.11 * tile.variation }
  })
}

function drawReveal(
  context: CanvasRenderingContext2D,
  image: HTMLImageElement,
  timedTiles: ReturnType<typeof timeTiles>,
  stars: ReturnType<typeof timeTiles>,
  progress: number
) {
  context.clearRect(0, 0, WIDTH, HEIGHT)
  context.save()

  // Paint an opacity mask, then draw the cropped color image into it.
  context.fillStyle = '#fff'
  for (const tile of timedTiles) {
    const alpha = Math.min(1, (progress - tile.revealAt) / FEATHER)
    if (alpha <= 0) continue

    context.globalAlpha = alpha
    context.fillRect(tile.x, tile.y, CELL_SIZE, CELL_SIZE)
  }

  const scale = Math.max(WIDTH / image.naturalWidth, HEIGHT / image.naturalHeight)
  const width = image.naturalWidth * scale
  const height = image.naturalHeight * scale
  context.globalAlpha = 1
  context.globalCompositeOperation = 'source-in'
  context.drawImage(image, (WIDTH - width) / 2, (HEIGHT - height) * 0.56, width, height)
  context.globalCompositeOperation = 'source-over'

  context.fillStyle = '#e8efff'
  for (const star of stars) {
    const brightness = 1 - Math.abs(progress - star.revealAt - 0.045) / STAR_WINDOW
    if (brightness <= 0) continue

    const x = star.x + CELL_SIZE / 2
    const y = star.y + CELL_SIZE / 2
    context.globalAlpha = brightness * 0.16
    context.beginPath()
    context.arc(x, y, 4, 0, Math.PI * 2)
    context.fill()
    context.globalAlpha = brightness * 0.9
    context.beginPath()
    context.arc(x, y, 1.35, 0, Math.PI * 2)
    context.fill()
  }

  context.restore()
}

function initialReveal(): Reveal {
  try {
    return window.sessionStorage.getItem(SESSION_KEY) === 'true' ? 'color' : 'monochrome'
  } catch {
    return 'monochrome'
  }
}

export default function Portrait() {
  const imageRef = useRef<HTMLImageElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const reducedMotion = useReducedMotion()
  const [imageReady, setImageReady] = useState(false)
  const [reveal, setReveal] = useState(initialReveal)

  function revealFrom(origin: Point = CENTER) {
    if (reveal !== 'monochrome') return

    setReveal(origin)
    try {
      window.sessionStorage.setItem(SESSION_KEY, 'true')
    } catch {
      // The portrait still stays in color on this visit when storage is unavailable.
    }
  }

  useEffect(() => {
    const image = imageRef.current
    if (!imageReady || !image?.naturalWidth || typeof reveal !== 'object') return

    const context = canvasRef.current?.getContext('2d')
    if (reducedMotion || !context) {
      setReveal('color')
      return
    }

    const timedTiles = timeTiles(reveal)
    const stars = timedTiles.filter((tile) => tile.sparkle)
    const startedAt = performance.now()

    const animate = (now: number) => {
      const elapsed = Math.max(0, (now - startedAt) / REVEAL_DURATION)
      if (elapsed >= 1) {
        setReveal('color')
        return
      }

      const progress = 1 - Math.pow(1 - elapsed, 1.35)
      drawReveal(context, image, timedTiles, stars, progress)
      frame = window.requestAnimationFrame(animate)
    }

    let frame = window.requestAnimationFrame(animate)
    return () => window.cancelAnimationFrame(frame)
  }, [imageReady, reducedMotion, reveal])

  return (
    <button
      type="button"
      className={reveal === 'color' ? 'portrait is-color' : 'portrait'}
      aria-label="Reveal Mohammed’s portrait in color"
      aria-disabled={reveal !== 'monochrome'}
      onPointerEnter={(event) => {
        if (event.pointerType !== 'mouse' || reveal !== 'monochrome') return

        const bounds = event.currentTarget.getBoundingClientRect()
        revealFrom({
          x: (event.clientX - bounds.left) / bounds.width * WIDTH,
          y: (event.clientY - bounds.top) / bounds.height * HEIGHT
        })
      }}
      onClick={() => revealFrom()}
    >
      <img ref={imageRef} src="/media/headsh.jpg" alt="Mohammed" onLoad={() => setImageReady(true)} />
      <canvas ref={canvasRef} className="portrait-reveal" width={WIDTH} height={HEIGHT} aria-hidden />
    </button>
  )
}
