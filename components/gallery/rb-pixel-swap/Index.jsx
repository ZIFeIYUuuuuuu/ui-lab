import PixelSwap from './PixelSwap.jsx'
import photo0 from './assets/1470770841072-f978cf4d019e.jpg'
import photo1 from './assets/1507525428034-b723cf961d3e.jpg'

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
      <PixelSwap
        firstContent={
          <img
            style={{ width: '100%', height: '100%', objectFit: 'cover' }}
            src={photo0}
            alt="山湖"
          />
        }
        secondContent={
          <img
            style={{ width: '100%', height: '100%', objectFit: 'cover' }}
            src={photo1}
            alt="海岸"
          />
        }
        aspectRatio="auto"
        style={{ height: '100%' }}
        pixelSize={32}
      />
    </div>
  )
}
