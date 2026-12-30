import { useEffect, useRef, useState } from 'react'
import type { PointerEvent } from 'react'
import { animateKnight, REVEAL_MS, SHOT_MS } from './knightMotion'
import { poseAt, turns } from './knightPoses'

type CameraProps = { galleryOpen: boolean; onCapture: () => void }

export default function KnightCamera({ galleryOpen, onCapture }: CameraProps) {
  const button = useRef<HTMLButtonElement>(null)
  const svg = useRef<SVGSVGElement>(null)
  const animation = useRef<ReturnType<typeof animateKnight>>()
  const input = useRef({ hovering: false, focused: false, pressed: false, shotAt: -Infinity, facing: 0, twist: 0 })
  const shutterTimer = useRef<number>()
  const drag = useRef<{ id: number; x: number; y: number; facing: number }>()
  const suppressClick = useRef(false)
  const [facing, setFacing] = useState(0)
  const pose = poseAt(facing)
  const back = turns[facing] === 'back'
  const rearQuarter = facing === 3 || facing === 5
  const head = pose.chin + ' H184 V-2 H-3 V134Z'

  useEffect(() => {
    animation.current = animateKnight(svg.current!, button.current!, input.current)
    return () => {
      animation.current?.stop()
      window.clearTimeout(shutterTimer.current)
    }
  }, [])

  useEffect(() => { animation.current?.refresh() }, [facing])

  function turnTo(step: number) {
    const next = ((step % turns.length) + turns.length) % turns.length
    input.current.facing = next
    setFacing(next)
  }

  function shoot() {
    const now = performance.now()
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (!reducedMotion && now - input.current.shotAt < SHOT_MS) return
    turnTo(0)
    if (reducedMotion) {
      onCapture()
      return
    }
    input.current.shotAt = now
    // Expanding the grid moves the bench. Finish the landing first on the initial shot.
    shutterTimer.current = window.setTimeout(onCapture, galleryOpen ? REVEAL_MS : SHOT_MS)
  }

  function startDrag(event: PointerEvent<HTMLButtonElement>) {
    if (!event.isPrimary || event.button !== 0) return
    suppressClick.current = false
    drag.current = { id: event.pointerId, x: event.clientX, y: event.clientY, facing }
    input.current.pressed = true
    event.currentTarget.setPointerCapture(event.pointerId)
  }

  function moveDrag(event: PointerEvent<HTMLButtonElement>) {
    const start = drag.current
    if (!start || event.pointerId !== start.id) return
    const dx = event.clientX - start.x
    if (!suppressClick.current && (Math.abs(dx) < 9 || Math.abs(dx) < Math.abs(event.clientY - start.y))) return
    suppressClick.current = true
    const rotation = dx / 23
    const steps = Math.round(rotation)
    input.current.twist = rotation - steps
    turnTo(start.facing + steps)
  }

  function finishDrag(event: PointerEvent<HTMLButtonElement>) {
    if (event.pointerId !== drag.current?.id) return
    drag.current = undefined
    input.current.pressed = false
    input.current.twist = 0
  }

  return (
    <button
      ref={button} type="button" className="hike-camera" aria-controls="hike-gallery" aria-expanded={galleryOpen}
      aria-label={galleryOpen ? 'Inspect the Knight and feature the next hiking photo' : 'Inspect the Knight and reveal hiking photos'}
      aria-description="Drag sideways or use the left and right arrow keys to turn the Knight."
      onPointerEnter={(event) => { input.current.hovering = event.pointerType === 'mouse' }}
      onPointerLeave={() => { input.current.hovering = false }}
      onPointerDown={startDrag} onPointerMove={moveDrag} onPointerUp={finishDrag}
      onPointerCancel={finishDrag} onLostPointerCapture={finishDrag}
      onFocus={(event) => { input.current.focused = event.currentTarget.matches(':focus-visible') }}
      onBlur={() => { input.current.focused = false }}
      onKeyDown={(event) => {
        if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return
        event.preventDefault()
        turnTo(input.current.facing + (event.key === 'ArrowLeft' ? -1 : 1))
      }}
      onClick={(event) => {
        if (!suppressClick.current || event.detail === 0) shoot()
        suppressClick.current = false
      }}
    >
      <span className="knight-speech" aria-hidden="true">Inspect</span>
      <svg ref={svg} className="knight-puppet" viewBox="-28 -22 224 345" aria-hidden focusable="false" data-facing={facing}>
        <defs>
          <mask id="knight-silhouette" maskUnits="userSpaceOnUse" x="0" y="0" width={pose.width} height="300">
            <image href={`/media/hikes/knight-${turns[facing]}-mask.svg`} width={pose.width} height="300" />
          </mask>
          <g id="knight-pose" mask="url(#knight-silhouette)">
            <image href="/media/hikes/knight-poses.png" x={-pose.x} y={-pose.y} width="735" height="427" />
          </g>
          <clipPath id="knight-head"><path d={head} /></clipPath>
          <clipPath id="knight-feet"><path d={pose.feet} /></clipPath>
          <clipPath id="knight-left-foot"><rect y="210" width={pose.split} height="92" /></clipPath>
          <clipPath id="knight-right-foot"><rect x={pose.split} y="210" width="85" height="92" /></clipPath>
          <mask id="knight-cloak" maskUnits="userSpaceOnUse" x="0" y="0" width="180" height="302">
            <rect width="180" height="302" fill="white" /><path d={head} /><path d={pose.feet} />
          </mask>
          <clipPath id="knight-eyes">
            {pose.eyes.map(([x,y,rx,ry]) => <ellipse key={x} cx={x} cy={y} rx={rx} ry={ry} />)}
          </clipPath>
          <radialGradient id="camera-light">
            <stop stopColor="white" />
            <stop offset=".34" stopColor="#e3f2ff" stopOpacity=".8" />
            <stop offset="1" stopColor="#bddfff" stopOpacity="0" />
          </radialGradient>
          <g id="knight-equipment" data-joint="equipment" opacity="0">
            <g fill="none" stroke="#171820" strokeWidth="9" strokeLinecap="round" strokeLinejoin="round">
              <path data-joint="leftArm" /><path data-joint="rightArm" />
            </g>
            <g data-joint="camera" transform="translate(91 197)">
              <g data-joint="slip" opacity="0">
                <rect x="-12" y="-3" width="24" height="18" rx="1" fill="#f1eadc" />
                <path d="M-9 0H9V10H-9Z" fill="#718875" />
              </g>
              <path d="M-20 -13v-6h12l3 6" fill="#918e94" stroke="#20212a" strokeWidth="2.5" />
              <rect x="-34" y="-15" width="68" height="32" rx="5" fill="#b7b8ba" stroke="#1b1d25" strokeWidth="3" />
              <path d="M-32 -3H32V10H-32Z" fill="#454756" />
              <rect x="-26" y="-11" width="14" height="5" rx="1.5" fill="#f7e2ae" />
              <circle cx="10" cy="0" r="12" fill="#8b96a0" stroke="#222832" strokeWidth="2.5" />
              <circle cx="10" cy="0" r="8.5" fill="#253646" /><circle cx="7.5" cy="-3" r="2.4" fill="#d6eeea" />
              <ellipse cx="-32" cy="3" rx="5.5" ry="7" fill="#22232d" stroke="#151720" strokeWidth="2" />
              <ellipse cx="32" cy="3" rx="5.5" ry="7" fill="#22232d" stroke="#151720" strokeWidth="2" />
              <circle data-joint="flash" opacity="0" cx="-20" cy="-9" r="170" fill="url(#camera-light)" />
            </g>
          </g>
        </defs>
        <g transform={`translate(84 0) scale(${(facing > 4 ? -1 : 1) * (rearQuarter ? 0.78 : 1)} 1) translate(-84 0)`}>
          <g data-joint="body">
            {back && <use href="#knight-equipment" />}
            <g data-joint="leftFoot"><g clipPath="url(#knight-feet)"><use href="#knight-pose" clipPath="url(#knight-left-foot)" /></g></g>
            <g data-joint="rightFoot"><g clipPath="url(#knight-feet)"><use href="#knight-pose" clipPath="url(#knight-right-foot)" /></g></g>
            <ellipse cx="85" cy="160" rx="20" ry="14" fill="#373c49" />
            <g data-joint="cape"><use href="#knight-pose" mask="url(#knight-cloak)" /></g>
            <g data-joint="head" clipPath="url(#knight-head)">
              <use href="#knight-pose" />
              <g mask="url(#knight-silhouette)">
                {pose.eyes.map(([x,y,rx,ry]) => <ellipse key={x} cx={x} cy={y} rx={rx+1} ry={ry+1} fill="#dbdbdb" />)}
                <g data-joint="gaze"><g data-joint="lids"><use href="#knight-pose" clipPath="url(#knight-eyes)" /></g></g>
              </g>
            </g>
            {!back && <use href="#knight-equipment" />}
          </g>
        </g>
      </svg>
    </button>
  )
}
