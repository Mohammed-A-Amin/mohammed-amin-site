import useStarReveal from './useStarReveal'

export default function Portrait() {
  const reveal = useStarReveal('homepage-portrait-color', 56)

  return (
    <button
      type="button"
      className={`portrait star-reveal${reveal.isColor ? ' is-color' : ''}`}
      aria-label="Reveal Mohammed’s portrait in color"
      aria-disabled={reveal.hasStarted}
      onPointerEnter={reveal.revealOnHover}
      onClick={reveal.revealFromCenter}
    >
      <img {...reveal.imageProps} src="/media/headsh.jpg" alt="Mohammed" />
      <canvas {...reveal.canvasProps} />
    </button>
  )
}
