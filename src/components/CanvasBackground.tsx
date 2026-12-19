import { useEffect, useRef } from 'react'

type CanvasBackgroundProps = {
  theme: 'light' | 'dark'
}

type Star = {
  x: number
  y: number
  size: number
  alpha: number
  phase: number
  speed: number
}

type Constellation = {
  name: string
  points: Array<[number, number]>
  edges: Array<[number, number]>
}

const CONSTELLATION_INTERVAL = 10000
const CONSTELLATION_DURATION = 5000

const constellations: Constellation[] = [
  {
    name: 'Aries',
    points: [
      [0.16, 0.54],
      [0.44, 0.42],
      [0.7, 0.5],
      [0.86, 0.36]
    ],
    edges: [[0, 1], [1, 2], [2, 3]]
  },
  {
    name: 'Leo',
    points: [
      [0.12, 0.68],
      [0.28, 0.42],
      [0.38, 0.16],
      [0.48, 0.34],
      [0.64, 0.34],
      [0.88, 0.42],
      [0.72, 0.64]
    ],
    edges: [[0, 1], [1, 2], [2, 3], [3, 0], [0, 6], [6, 5], [5, 4], [4, 1]]
  },
  {
    name: 'Taurus',
    points: [
      [0.18, 0.54],
      [0.36, 0.42],
      [0.5, 0.54],
      [0.36, 0.68],
      [0.82, 0.2],
      [0.86, 0.84]
    ],
    edges: [[0, 1], [1, 2], [2, 3], [3, 0], [1, 4], [3, 5]]
  },
  {
    name: 'Orion',
    points: [
      [0.2, 0.14],
      [0.66, 0.1],
      [0.34, 0.44],
      [0.48, 0.47],
      [0.62, 0.5],
      [0.22, 0.86],
      [0.74, 0.82],
      [0.48, 0.68]
    ],
    edges: [[0, 2], [1, 4], [2, 3], [3, 4], [2, 5], [4, 6], [3, 7]]
  },
  {
    name: 'Ursa Major',
    points: [
      [0.08, 0.42],
      [0.24, 0.36],
      [0.42, 0.42],
      [0.58, 0.34],
      [0.7, 0.48],
      [0.86, 0.44],
      [0.92, 0.28]
    ],
    edges: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [4, 6]]
  },
  {
    name: 'Big Dipper',
    points: [
      [0.08, 0.36],
      [0.25, 0.28],
      [0.43, 0.34],
      [0.58, 0.26],
      [0.7, 0.44],
      [0.9, 0.5],
      [0.84, 0.68]
    ],
    edges: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 4]]
  },
  {
    name: 'Cassiopeia',
    points: [
      [0.08, 0.62],
      [0.28, 0.24],
      [0.5, 0.56],
      [0.72, 0.22],
      [0.92, 0.58]
    ],
    edges: [[0, 1], [1, 2], [2, 3], [3, 4]]
  },
  {
    name: 'Cygnus',
    points: [
      [0.5, 0.08],
      [0.5, 0.34],
      [0.5, 0.64],
      [0.5, 0.92],
      [0.16, 0.52],
      [0.84, 0.5]
    ],
    edges: [[0, 1], [1, 2], [2, 3], [4, 1], [1, 5]]
  },
  {
    name: 'Lyra',
    points: [
      [0.2, 0.1],
      [0.48, 0.34],
      [0.76, 0.42],
      [0.64, 0.78],
      [0.28, 0.68]
    ],
    edges: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 1]]
  }
]

const featuredConstellations = constellations.slice(0, 3)

// Stable positions keep the sky from reshuffling on resize or navigation.
function skyRandom(seed: number) {
  return () => {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0
    return seed / 4294967296
  }
}

function createStars(width: number, height: number) {
  const random = skyRandom(49268)
  const stars: Star[] = []
  const count = Math.min(Math.round(width * height / 8600), 320)
  for (let i = 0; i < count; i++) {
    const magnitude = random() ** 3
    stars.push({
      x: 12 + random() * (width - 24),
      y: random() * height,
      size: 0.66 + 0.95 * magnitude,
      alpha: 0.52 + 0.44 * random(),
      phase: random() * Math.PI * 2,
      speed: 0.00065 + 0.00085 * random()
    })
  }

  return stars
}

function drawDistantStars(context: CanvasRenderingContext2D, width: number, height: number) {
  const random = skyRandom(931)
  context.fillStyle = '#fff'
  const distantCount = Math.min(Math.round(width * height / 510), 6000)
  for (let i = 0; i < distantCount; i++) {
    const magnitude = random() ** 4
    context.globalAlpha = 0.14 + 0.4 * magnitude
    context.beginPath()
    context.arc(random() * width, random() * height, 0.34 + 0.5 * magnitude, 0, Math.PI * 2)
    context.fill()
  }
}

function drawStar(
  context: CanvasRenderingContext2D,
  halo: CanvasGradient,
  x: number,
  y: number,
  size: number,
  alpha: number
) {
  context.save()
  context.translate(x, y)
  context.scale(size, size)
  context.globalAlpha = alpha
  context.fillStyle = halo
  context.fillRect(-8, -8, 16, 16)
  context.fillStyle = '#fff'
  if (size > 1.34) {
    context.globalAlpha = alpha * Math.min(1, (size - 1.34) / 0.23)
    context.beginPath()
    context.moveTo(0, -5)
    context.quadraticCurveTo(0, 0, 3.5, 0)
    context.quadraticCurveTo(0, 0, 0, 5)
    context.quadraticCurveTo(0, 0, -3.5, 0)
    context.quadraticCurveTo(0, 0, 0, -5)
    context.fill()
    context.globalAlpha = alpha
  }
  context.beginPath()
  context.arc(0, 0, 1, 0, Math.PI * 2)
  context.fill()
  context.restore()
}

function placeConstellations(width: number, height: number) {
  // The stacked portrait leaves two narrow strips of sky on either side.
  const stacked = width <= 900
  const margin = Math.max(14, (width - (width <= 560 ? 230 : 320)) / 2)
  const size = stacked ? Math.min(margin, 164) : Math.min(width * 0.18, height * 0.28, 270)
  const centers = stacked
    ? [[margin / 2, 173], [width - margin / 2, 275], [margin / 2, 322]]
    : [[width * 0.71, height * 0.73], [width * 0.19, height * 0.72], [width * 0.89, height * 0.46]]

  return featuredConstellations.map(({ points, edges }, index) => {
    const [centerX, centerY] = centers[index]
    return {
      edges,
      points: points.map(([x, y]) => ({
        x: centerX + (x - 0.5) * size,
        y: centerY + (y - 0.5) * size
      }))
    }
  })
}

function drawConstellations(
  context: CanvasRenderingContext2D,
  halo: CanvasGradient,
  groups: ReturnType<typeof placeConstellations>,
  elapsed: number
) {
  const cycle = CONSTELLATION_INTERVAL * groups.length
  const time = (elapsed - 2500) % cycle
  groups.forEach(({ points, edges }, index) => {
    const age = time - index * CONSTELLATION_INTERVAL
    const fade = Math.max(0, Math.min(1, age / 1400, (CONSTELLATION_DURATION - age) / 1700))

    // The same stars stay in the sky as their connecting lines appear and recede.
    if (fade > 0) {
      context.beginPath()
      for (const [from, to] of edges) {
        context.moveTo(points[from].x, points[from].y)
        context.lineTo(points[to].x, points[to].y)
      }
      context.strokeStyle = `rgba(255, 255, 255, ${0.26 * fade})`
      context.lineWidth = 0.85
      context.stroke()
    }
    points.forEach(({ x, y }, i) => {
      const size = i % 2 === 0 ? 1.24 : 0.88
      drawStar(context, halo, x, y, size + 0.24 * fade, 0.46 + 0.46 * fade)
    })
  })
}

export default function CanvasBackground({ theme }: CanvasBackgroundProps) {
  const distantRef = useRef<HTMLCanvasElement>(null)
  const starsRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const distant = distantRef.current?.getContext('2d')
    const context = starsRef.current?.getContext('2d')
    if (!distant || !context) return

    const motion = window.matchMedia('(prefers-reduced-motion: reduce)')
    const halo = context.createRadialGradient(0, 0, 0, 0, 0, 8)
    halo.addColorStop(0, 'rgba(255,255,255,0.85)')
    halo.addColorStop(0.2, 'rgba(235,240,255,0.19)')
    halo.addColorStop(0.5, 'rgba(235,240,255,0.05)')
    halo.addColorStop(1, 'rgba(235,240,255,0)')

    const start = performance.now()
    let width = 0
    let height = 0
    let pixelRatio = 0
    let stars: Star[] = []
    let groups: ReturnType<typeof placeConstellations> = []
    let frame = 0
    let lastDraw = -Infinity

    const draw = (now: number) => {
      const elapsed = motion.matches ? 0 : now - start
      context.clearRect(0, 0, width, height)
      for (const star of stars) {
        const shimmer = 0.76 + 0.24 * Math.sin(star.phase + elapsed * star.speed)
        drawStar(context, halo, star.x, star.y, star.size, star.alpha * shimmer)
      }
      drawConstellations(context, halo, groups, elapsed)
      lastDraw = now
    }

    const animate = (now: number) => {
      // A frame can already be queued when the motion preference changes.
      if (motion.matches || document.hidden) return
      if (now - lastDraw >= 1000 / 30 - 1) draw(now)
      frame = window.requestAnimationFrame(animate)
    }

    const updateMotion = () => {
      window.cancelAnimationFrame(frame)
      if (document.hidden) return
      draw(performance.now())
      if (!motion.matches) frame = window.requestAnimationFrame(animate)
    }

    const resize = () => {
      const { clientWidth, clientHeight } = context.canvas
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      if (width === clientWidth && height === clientHeight && pixelRatio === dpr) return

      width = clientWidth
      height = clientHeight
      pixelRatio = dpr
      for (const layer of [distant, context]) {
        layer.canvas.width = Math.round(width * dpr)
        layer.canvas.height = Math.round(height * dpr)
        layer.setTransform(dpr, 0, 0, dpr, 0, 0)
      }
      drawDistantStars(distant, width, height)
      stars = createStars(width, height)
      groups = placeConstellations(width, height)
      updateMotion()
    }

    resize()
    window.addEventListener('resize', resize)
    motion.addEventListener('change', updateMotion)
    document.addEventListener('visibilitychange', updateMotion)
    return () => {
      window.cancelAnimationFrame(frame)
      window.removeEventListener('resize', resize)
      motion.removeEventListener('change', updateMotion)
      document.removeEventListener('visibilitychange', updateMotion)
    }
  }, [])

  return (
    <div className="canvas-bg" data-theme={theme} aria-hidden>
      <canvas ref={distantRef} />
      <canvas ref={starsRef} />
    </div>
  )
}
