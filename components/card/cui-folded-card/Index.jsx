import React from "react"
import * as C from "./folded-card.tsx"
import "./demo.css"

export default function Demo() {
  return <C.FoldedCard className="w-80 bg-white"><C.FoldedCardFold/><C.FoldedCardBorder/><C.FoldedCardPreview className="grid h-40 place-items-center"><C.FoldedCardGrid/><span className="text-5xl font-bold tracking-tighter">Aa</span></C.FoldedCardPreview><C.FoldedCardFooter><C.FoldedCardHeading><C.FoldedCardTitle>Typography</C.FoldedCardTitle><C.FoldedCardBadge>01</C.FoldedCardBadge></C.FoldedCardHeading><C.FoldedCardDescription>Type scales and spacing</C.FoldedCardDescription></C.FoldedCardFooter></C.FoldedCard>
}
