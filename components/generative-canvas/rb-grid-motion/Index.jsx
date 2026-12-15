import GridMotion from './GridMotion.jsx'

const photos = [
  "./assets/1441974231531-c6227db76b6e.jpg",
  "./assets/1469474968028-56623f02e42e.jpg",
  "./assets/1470071459604-3b5ec3a7fe05.jpg",
  "./assets/1470252649378-9c29740c9fa8.jpg",
  "./assets/1470770841072-f978cf4d019e.jpg",
  "./assets/1472214103451-9374bd1c798e.jpg",
  "./assets/1500530855697-b586d89ba3ee.jpg",
  "./assets/1501785888041-af3ef285b470.jpg",
  "./assets/1518837695005-2083093ee35b.jpg"
]

export default function Index() {
  return (
    <div className="relative h-dvh w-full overflow-hidden bg-black">
      <GridMotion items={photos} />
    </div>
  )
}
