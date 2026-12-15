import ShapeBlur from './ShapeBlur.jsx'

export default function Index() {
  return (
    <div className="relative grid h-dvh w-full place-items-center overflow-hidden bg-[#101018]">
      <ShapeBlur shape="polygon" echoes={3} size={0.72} thickness={3} color="#c5baff" />
    </div>
  )
}
