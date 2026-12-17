import React from "react"
import * as C from "./hero-heatmap.tsx"
import "./demo.css"
import photo from "./assets/icon.svg"

export default function Demo() {
  return <C.default image={photo} className="isolate" title="Heatmap" subtitle="Cult UI" description="Interactive shader studies" showBadges={false} showCta={false} />
}
