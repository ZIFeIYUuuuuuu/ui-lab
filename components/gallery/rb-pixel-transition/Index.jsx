import ridge from './assets/ridge.jpg'
import forest from './assets/forest.jpg'
import PixelTransition from './PixelTransition.jsx'

export default function Index() {
  return (
    <PixelTransition
      style={{ width: 'min(82vw, 110vh, 520px)' }}
      aspectRatio="66.67%"
      gridSize={16}
      pixelColor="#e5e1ff"
      firstContent={<img src={ridge} alt="山峰" className="h-full w-full object-cover" />}
      secondContent={<img src={forest} alt="森林" className="h-full w-full object-cover" />}
    />
  )
}
