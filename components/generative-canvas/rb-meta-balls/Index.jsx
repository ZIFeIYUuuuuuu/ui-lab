import MetaBalls from './MetaBalls.jsx'

export default function Index() {
  return (
    <div className="relative grid h-dvh w-full place-items-center overflow-hidden bg-[#101018]">
      <MetaBalls color="#b39aff" cursorBallColor="#74ecff" enableTransparency />
    </div>
  )
}
