import Cubes from './Cubes.jsx'

export default function Index() {
  return (
    <div className="h-[90vmin] w-[90vmin]">
      <Cubes gridSize={9} edgeColor="#bcb4ff" rippleColor="#8e74ff" />
    </div>
  )
}
