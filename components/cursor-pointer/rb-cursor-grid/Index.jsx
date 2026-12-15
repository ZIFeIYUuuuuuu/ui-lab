import CursorGrid from './CursorGrid.jsx'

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
      <span style={{ position: 'absolute', pointerEvents: 'none' }}>Grid</span>
      <CursorGrid cellSize={42} ambient={0.3} />
    </div>
  )
}
