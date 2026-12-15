import alpine from './assets/alpine.jpg'
import GradualBlur from './GradualBlur.jsx'

export default function Index() {
  return (
    <figure className="relative h-[84vh] w-[88vw] max-w-2xl overflow-hidden rounded-2xl">
      <img src={alpine} alt="湖畔山景" className="h-full w-full object-cover" />
      <GradualBlur height="55%" strength={3} hoverIntensity={0} />
    </figure>
  )
}
