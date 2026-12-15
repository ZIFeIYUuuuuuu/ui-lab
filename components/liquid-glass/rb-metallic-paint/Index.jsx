import MetallicPaint from './MetallicPaint.jsx'
import photo0 from './assets/1464822759023-fed622ff2c3b.jpg'

export default function Index() {
  return (
    <div
      style={{
        position: 'relative',
        display: 'grid',
        placeItems: 'center',
        width: '100vw',
        height: '100dvh',
        overflow: 'hidden',
        background: '#0b0b12',
        color: '#f5f4fa',
        font: '700 10vw/1 system-ui',
        letterSpacing: '-0.06em',
      }}
    >
      <MetallicPaint imageSrc={photo0} />
    </div>
  )
}
