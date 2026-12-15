import SlideCommit from './SlideCommit.jsx'

export default function Index() {
  return (
    <div className="grid w-full place-items-center overflow-clip py-6">
      <SlideCommit label="Slide to confirm" doneLabel="Confirmed" />
    </div>
  )
}
