import HalftoneReveal from './HalftoneReveal.jsx'
import photo0 from './assets/1517841905240-472988babdf9.jpg'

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
      <HalftoneReveal src={photo0} />
    </div>
  )
}
