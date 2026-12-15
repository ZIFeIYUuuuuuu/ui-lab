import StickerPeel from './StickerPeel.jsx'
import photo0 from './assets/1470770841072-f978cf4d019e.jpg'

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
      <StickerPeel imageSrc={photo0} rotate={-9} width={245} />
    </div>
  )
}
