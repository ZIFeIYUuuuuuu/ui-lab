import ScrollExpand from './ScrollExpand.jsx'
import photo0 from './assets/1501785888041-af3ef285b470.jpg'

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
      <ScrollExpand src={photo0} title="Alpine" scrollHint="滚动展开" />
    </div>
  )
}
