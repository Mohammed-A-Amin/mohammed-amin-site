import type useStarReveal from './useStarReveal'

type CardThumbnailProps = {
  src?: string
  reveal: ReturnType<typeof useStarReveal>
}

export default function CardThumbnail({ src, reveal }: CardThumbnailProps) {
  return (
    <div className={`thumb star-reveal${reveal.isColor ? ' is-color' : ''}`}>
      {src && (
        <>
          <img {...reveal.imageProps} src={src} alt="" />
          <canvas {...reveal.canvasProps} />
        </>
      )}
    </div>
  )
}
