import { poseAt, turns } from './knightPoses'

const SHUTTER_MS = 580
const FLASH_MS = 160
const RETURN_MS = 460
export const REVEAL_MS = SHUTTER_MS + FLASH_MS / 2
export const SHOT_MS = SHUTTER_MS + FLASH_MS + RETURN_MS

export type KnightInput = {
  hovering: boolean
  focused: boolean
  pressed: boolean
  shotAt: number
  facing: number
  twist: number
}

function unit(value: number) {
  return Math.max(0, Math.min(1, value))
}

function smooth(value: number) {
  const t = unit(value)
  return t * t * (3 - 2 * t)
}

// Two equal-length bones meet at an elbow on the outward side of the grip.
function armPath(sx: number, sy: number, gx: number, gy: number, side: number) {
  const dx = gx - sx
  const dy = gy - sy
  const span = Math.max(0.1, Math.hypot(dx, dy))
  const bend = side * Math.sqrt(Math.max(0, 29 * 29 - span * span / 4))
  const elbowX = (sx + gx) / 2 - dy / span * bend
  const elbowY = (sy + gy) / 2 + dx / span * bend
  return `M ${sx} ${sy} L ${elbowX} ${elbowY} L ${gx} ${gy}`
}

export function animateKnight(svg: SVGSVGElement, button: HTMLButtonElement, input: KnightInput) {
  const parts = Object.fromEntries(Array.from(
    svg.querySelectorAll<SVGGraphicsElement>('[data-joint]'),
    (node) => [node.dataset.joint, node]
  ))
  const transform = (part: string, value: string) => parts[part].setAttribute('transform', value)
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)')
  let targetX = 0
  let targetY = 0
  let lookX = 0
  let lookY = 0
  let trailingX = 0
  let attention = 0
  let visible = true
  let frame = 0
  let lastFrame = 0

  function trackPointer(event: PointerEvent) {
    if (!visible || motion.matches || event.pointerType === 'touch') return
    const rect = button.getBoundingClientRect()
    const dx = event.clientX - rect.left - rect.width / 2
    const dy = event.clientY - (rect.bottom - rect.width * 0.6)
    const distance = Math.hypot(dx, dy)
    const interest = 1 - smooth((distance - 110) / 125)
    targetX = Math.max(-1, Math.min(1, dx / 49)) * interest
    targetY = Math.max(-1, Math.min(1, dy / 58)) * interest
  }

  function draw(now: number, delta: number) {
    const still = motion.matches
    const pose = poseAt(input.facing)
    const direction = input.facing > 4 ? -1 : 1
    const follow = 1 - Math.exp(-delta / 88)
    lookX = still ? 0 : lookX + (targetX * direction - lookX) * follow
    lookY = still ? 0 : lookY + (targetY - lookY) * follow
    trailingX = still ? 0 : trailingX + (lookX - trailingX) * (1 - Math.exp(-delta / 220))
    const wantsAttention = Number(input.hovering || input.focused || input.pressed)
    attention = still ? 0 : attention + (wantsAttention - attention) * (1 - Math.exp(-delta / 140))

    // Measure the hop in the turnaround sheet's coordinates, with the seat at y=235.
    // Hold the character poses on twos, but let the light and pointer tracking run smoothly.
    const elapsed = still ? Infinity : Math.max(0, now - input.shotAt)
    const frameDuration = 1000 / 12
    const poseTime = Math.floor(elapsed / frameDuration) * frameDuration
    const shotWeight = smooth((SHOT_MS - elapsed) / RETURN_MS)
    const stand = smooth((poseTime - 90) / 250) * smooth((SHOT_MS - poseTime - 105) / 310)
    const lift = smooth((poseTime - 280) / 220) * shotWeight ** 3
    const jump = 4 * stand * (1 - stand)
    const dip = Math.sin(Math.PI * unit(poseTime / 165)) + 0.65 * Math.sin(Math.PI * unit((poseTime - 1050) / 160))
    const resting = (1 - stand) * (1 - attention)
    const breath = still ? 0 : Math.sin(Math.floor(now / frameDuration) * frameDuration / 890)
    const swing = jump + breath * 0.14 * attention
    const lag = lookX - trailingX
    const dragTilt = still ? 0 : input.twist * 5 * direction

    transform('body', `translate(${lookX * 2} ${28 * stand + dip * 6 - jump * 42}) rotate(${lookX * 2 - jump * 3 + dragTilt} 84 235)`)
    transform('cape', `translate(85 159) skewX(${swing * 1.5 - lag * 8 + jump * 4}) scale(${0.68 + 0.32 * stand} ${0.69 + 0.31 * stand + breath * 0.012}) translate(-85 -159)`)
    const feet = -28 * (1 - stand)
    transform('leftFoot', `translate(0 ${feet}) rotate(${swing * 7 + lag * 8 + jump * 24} 76 248)`)
    transform('rightFoot', `translate(0 ${feet}) rotate(${-swing * 7 + lag * 7 - jump * 17} 110 249)`)

    const headTilt = lookX * 5 - attention * 2 + dip * 4 - jump * 3
    const headY = 157 + lookY * 3 - lift * 5 - attention * 5 + resting * (3 + breath)
    transform('head', `translate(${84 + lookX * 4} ${headY}) rotate(${headTilt}) scale(${1 - Math.abs(lookX) * 0.055} ${1 - Math.abs(lookY) * 0.025}) translate(-84 -153)`)
    transform('gaze', `translate(${lookX * 4} ${lookY * 2.2})`)
    const shutterBlink = Math.max(0, 1 - Math.abs(elapsed - SHUTTER_MS) / 95)
    transform('lids', `translate(0 ${pose.eyeLine}) scale(1 ${1 - 0.93 * shutterBlink}) translate(0 ${-pose.eyeLine})`)

    const camera = smooth((elapsed - 165) / 130) * shotWeight ** 2
    parts.equipment.setAttribute('opacity', String(camera))
    if (!camera) return

    const rearQuarter = turns[input.facing] === 'back' && input.facing !== 4
    const cx = (rearQuarter ? 141 : pose.cameraX) + lookX * 5 + lift * 7
    const width = rearQuarter ? 0.51 : pose.cameraWidth
    const cy = 197 + lookY * 3 - lift * 59 + breath - jump * 2
    const angle = -7 + lookX * 6 + lift * 5 + jump * 6
    const radians = angle * Math.PI / 180
    for (const side of [-1, 1]) {
      const gripX = cx + side * 32 * width * Math.cos(radians) - 3 * Math.sin(radians)
      const gripY = cy + side * 32 * width * Math.sin(radians) + 3 * Math.cos(radians)
      const left = side < 0
      const shoulder = left ? pose.cameraX - 39 : Math.min(128, pose.cameraX + 34)
      parts[left ? 'leftArm' : 'rightArm'].setAttribute('d', armPath(shoulder, 171, gripX, gripY, -side))
    }
    transform('camera', `translate(${cx} ${cy}) rotate(${angle}) scale(${width} 1)`)
    const light = Math.sin(Math.PI * unit((elapsed - SHUTTER_MS) / FLASH_MS))
    parts.flash.setAttribute('opacity', String(light < 0.01 ? 0 : light))
    const paper = unit((elapsed - SHUTTER_MS - 55) / 240)
    transform('slip', `translate(0 ${paper * 22}) rotate(${paper * -7})`)
    parts.slip.setAttribute('opacity', String(paper * shotWeight))
  }

  function tick(now: number) {
    const delta = now - lastFrame
    if (delta >= 1000 / 40) {
      draw(now, Math.min(delta, 80))
      lastFrame = now
    }
    frame = requestAnimationFrame(tick)
  }

  function sync() {
    cancelAnimationFrame(frame)
    lastFrame = performance.now()
    draw(lastFrame, 0)
    if (visible && !document.hidden && !motion.matches) frame = requestAnimationFrame(tick)
  }

  const observer = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting
    sync()
  })
  observer.observe(button)
  window.addEventListener('pointermove', trackPointer, { passive: true })
  document.addEventListener('visibilitychange', sync)
  motion.addEventListener('change', sync)
  sync()
  function stop() {
    cancelAnimationFrame(frame)
    observer.disconnect()
    window.removeEventListener('pointermove', trackPointer)
    document.removeEventListener('visibilitychange', sync)
    motion.removeEventListener('change', sync)
  }
  return { refresh: sync, stop }
}
