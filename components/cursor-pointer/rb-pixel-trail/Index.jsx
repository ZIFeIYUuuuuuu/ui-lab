import PixelTrail from './PixelTrail.jsx'

export default function Index() {
  return (
    <div className="relative grid h-dvh w-full place-items-center overflow-hidden bg-[#101018]">
      <span className="pointer-events-none absolute inset-0 grid place-items-center text-[clamp(2rem,9vw,5rem)] font-semibold tracking-tighter text-white/80">Pixels</span>
      <PixelTrail color="#b099ff" clickBurst maxAge={550} />
    </div>
  )
}
