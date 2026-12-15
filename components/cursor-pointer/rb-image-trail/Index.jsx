import ImageTrail from './ImageTrail.jsx'
import photo0 from './assets/1464822759023-fed622ff2c3b.jpg'
import photo1 from './assets/1470071459604-3b5ec3a7fe05.jpg'
import photo2 from './assets/1470770841072-f978cf4d019e.jpg'
import photo3 from './assets/1472214103451-9374bd1c798e.jpg'
import photo4 from './assets/1500530855697-b586d89ba3ee.jpg'
import photo5 from './assets/1501785888041-af3ef285b470.jpg'
import photo6 from './assets/1507525428034-b723cf961d3e.jpg'
import photo7 from './assets/1518837695005-2083093ee35b.jpg'

const photos = [photo0, photo1, photo2, photo3, photo4, photo5, photo6, photo7]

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
      <span style={{ position: 'absolute', pointerEvents: 'none' }}>
        Wander
      </span>
      <ImageTrail
        items={photos}
        size={145}
        threshold={42}
        rotation={12}
        lifetime={0.8}
      />
    </div>
  )
}
