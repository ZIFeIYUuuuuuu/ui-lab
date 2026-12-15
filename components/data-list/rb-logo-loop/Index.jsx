import { Aperture, Atom, Boxes, Command, Fingerprint, Orbit, Triangle, Waves } from 'lucide-react'
import LogoLoop from './LogoLoop.jsx'

export default function Index() {
  const logos = [Aperture, Atom, Boxes, Command, Fingerprint, Orbit, Triangle, Waves].map(Icon => ({ node: <Icon size={44} strokeWidth={1.6} /> }))
  return (
    <LogoLoop logos={logos} logoHeight={44} gap={56} speed={72} scaleOnHover pauseOnHover />
  )
}
