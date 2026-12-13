import { useEffect, useRef, useState } from 'react'
import { useReducedMotion } from 'framer-motion'
import { Sparkles } from 'lucide-react'

const WIDTH = 400
const HEIGHT = 448
const CELL_SIZE = 12
const COLUMNS = Math.ceil(WIDTH / CELL_SIZE)
const REVEAL_DURATION = 820
const STAR_WINDOW = 0.075

const tiles = Array.from({ length: COLUMNS * Math.ceil(HEIGHT / CELL_SIZE) }, (_, index) => {
  const x = index % COLUMNS * CELL_SIZE
  const y = Math.floor(index / COLUMNS) * CELL_SIZE
  const scatter = Math.sin((index + 1) * 91.37) * 7156.81
  const variation = scatter - Math.floor(scatter)

  // Keep each tile's timing fixed so the same pattern can rewind smoothly.
  return {
    x,
    y,
    revealAt: 0.42 * x / WIDTH + 0.30 * (1 - y / HEIGHT) + 0.28 * variation,
    sparkle: index * 97 % 137 < 5
  }
})

const sparkles = tiles.filter((tile) => tile.sparkle)

function drawReveal(context: CanvasRenderingContext2D, image: HTMLImageElement, progress: number) {
  context.clearRect(0, 0, WIDTH, HEIGHT)
  if (progress === 0) return

  context.save()
  context.beginPath()
  for (const tile of tiles) {
    if (progress >= tile.revealAt) context.rect(tile.x, tile.y, CELL_SIZE, CELL_SIZE)
  }
  context.clip()

  const scale = Math.max(WIDTH / image.naturalWidth, HEIGHT / image.naturalHeight)
  const width = image.naturalWidth * scale
  const height = image.naturalHeight * scale
  context.drawImage(image, (WIDTH - width) / 2, (HEIGHT - height) * 0.56, width, height)
  context.restore()

  if (progress === 1) return

  for (const star of sparkles) {
    const brightness = 1 - Math.abs(progress - star.revealAt) / STAR_WINDOW
    if (brightness <= 0) continue

    const x = star.x + CELL_SIZE / 2
    const y = star.y + CELL_SIZE / 2
    context.fillStyle = `rgba(246, 250, 255, ${brightness * 0.85})`
    context.fillRect(x - 4, y, 9, 1)
    context.fillRect(x, y - 4, 1, 9)
  }
}

export default function Portrait() {
  const imageRef = useRef<HTMLImageElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const progressRef = useRef(0)
  const reducedMotion = useReducedMotion()
  const [imageReady, setImageReady] = useState(false)
  const [hovered, setHovered] = useState(false)
  const [pinned, setPinned] = useState(false)
  const [showColor, setShowColor] = useState(false)
  const wantsColor = hovered || pinned

  useEffect(() => {
    const image = imageRef.current
    if (!imageReady || !image?.naturalWidth) return

    const context = canvasRef.current?.getContext('2d')
    const target = wantsColor ? 1 : 0
    const start = progressRef.current

    if (reducedMotion || !context) {
      context?.clearRect(0, 0, WIDTH, HEIGHT)
      progressRef.current = target
      setShowColor(wantsColor)
      return
    }

    if (start === target) return

    drawReveal(context, image, start)
    setShowColor(false)

    const startedAt = performance.now()
    const duration = REVEAL_DURATION * Math.abs(target - start)

    const animate = (now: number) => {
      const elapsed = Math.max(0, Math.min(1, (now - startedAt) / duration))
      progressRef.current = start + (target - start) * elapsed
      drawReveal(context, image, progressRef.current)

      if (elapsed < 1) {
        frame = window.requestAnimationFrame(animate)
      } else {
        setShowColor(wantsColor)
      }
    }

    let frame = window.requestAnimationFrame(animate)
    return () => window.cancelAnimationFrame(frame)
  }, [imageReady, reducedMotion, wantsColor])

  return (
    <button
      type="button"
      className={showColor ? 'portrait is-color' : 'portrait'}
      aria-label="Keep Mohammed’s portrait in color"
      aria-pressed={pinned}
      onPointerEnter={(event) => {
        if (event.pointerType === 'mouse') setHovered(true)
      }}
      onPointerLeave={() => setHovered(false)}
      onClick={() => setPinned((isPinned) => !isPinned)}
    >
      <img ref={imageRef} src="/media/headsh.jpg" alt="Mohammed" onLoad={() => setImageReady(true)} />
      <canvas ref={canvasRef} className="portrait-reveal" width={WIDTH} height={HEIGHT} aria-hidden />
      <span className="portrait-toggle" aria-hidden>
        <Sparkles size={14} />
      </span>
    </button>
  )
}
