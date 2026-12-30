import { useCallback, useEffect, useState } from 'react'
import HikePhotos, { hikePhotos } from '../components/HikePhotos'
import KnightCamera from '../components/KnightCamera'
import Portrait from '../components/Portrait'

const SCRAMBLE_CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789@$%#&*<>/[]{}'

function ScrambleText({
  text,
  delay = 0,
  duration = 900
}: {
  text: string
  delay?: number
  duration?: number
}) {
  const [displayText, setDisplayText] = useState(text)

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (prefersReducedMotion) {
      setDisplayText(text)
      return
    }

    let animationFrame = 0
    let startTime = 0
    let hasStarted = false

    const scramble = (timestamp: number) => {
      if (!hasStarted) {
        hasStarted = true
        startTime = timestamp
      }

      const elapsed = Math.max(0, timestamp - startTime - delay)
      const progress = Math.min(elapsed / duration, 1)
      const revealedCount = Math.floor(progress * text.length)

      if (elapsed < 0) {
        setDisplayText(createScramble(text, 0))
        animationFrame = window.requestAnimationFrame(scramble)
        return
      }

      setDisplayText(createScramble(text, revealedCount))

      if (progress < 1) {
        animationFrame = window.requestAnimationFrame(scramble)
      } else {
        setDisplayText(text)
      }
    }

    setDisplayText(createScramble(text, 0))
    animationFrame = window.requestAnimationFrame(scramble)

    return () => window.cancelAnimationFrame(animationFrame)
  }, [delay, duration, text])

  return (
    <span className="decrypt-text" aria-label={text}>
      <span className="decrypt-text-layout" aria-hidden>{text}</span>
      <span className="decrypt-text-display" aria-hidden>{displayText}</span>
    </span>
  )
}

function createScramble(text: string, revealedCount: number) {
  return Array.from(text, (char, index) => {
    if (char.trim() === '' || index < revealedCount) return char
    if (/[.,'’\-]/.test(char)) return char
    return SCRAMBLE_CHARS[Math.floor(Math.random() * SCRAMBLE_CHARS.length)]
  }).join('')
}

export default function Home() {
  const [selectedHike, setSelectedHike] = useState(-1)
  const takePhoto = useCallback(() => setSelectedHike((current) => (current + 1) % hikePhotos.length), [])
  const heading = "Hi, I'm Mohammed."
  const firstParagraph = "I'm a software engineer, filmmaker, and first-gen Bangladeshi-American."
  const secondParagraph = "I'm currently a senior studying EECS at UC Berkeley. I focus on building innovative solutions at the intersection of human-computer interaction and AI. Previously, I interned at OpenAI and AWS."
  const thirdParagraph = 'Outside of work, I like creating short films, playing tabla, video games, weightlifting, and hiking.'

  return (
    <section id="home" className="home-shell scroll-section">
      <div className="home-intro">
        <div className="about-layout">
          <div className="portrait-stage">
            <Portrait />
          </div>
          <div className="about-content">
            <h1 className="about-title">
              {heading}
            </h1>
            <div className="about-rule" />
            <div className="about-short">
              <p>
                <ScrambleText text={firstParagraph} delay={520} duration={1300} />
              </p>
              <p>
                <ScrambleText text={secondParagraph} delay={820} duration={1600} />
              </p>
              <p>
                <ScrambleText text={thirdParagraph} delay={1120} duration={1500} />
              </p>
            </div>
          </div>
        </div>
      </div>
      <div className="knight-rest">
        <KnightCamera galleryOpen={selectedHike >= 0} onCapture={takePhoto} />
      </div>
      <HikePhotos selected={selectedHike} onSelect={setSelectedHike} />
    </section>
  )
}
