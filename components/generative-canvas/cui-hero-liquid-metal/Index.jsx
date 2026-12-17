import React from "react"
import * as C from "./hero-liquid-metal.tsx"
import "./demo.css"
import photo from "./assets/icon.svg"

export default function Demo() {
  return <C.default image={photo} className="isolate" title="Liquid Metal" subtitle="Cult UI" description="Interactive shader studies" showBadges={false} showCta={false} />
}
