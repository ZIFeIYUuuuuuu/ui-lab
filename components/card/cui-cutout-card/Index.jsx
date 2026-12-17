import React from "react"
import * as C from "./cutout-card.tsx"
import "./demo.css"
import photo from "./assets/1500530855697-b586d89ba3ee.jpg"

export default function Demo() {
  return <C.CutoutCard className={C.cutoutCardSurfaceClassName+' w-80'}><C.CutoutCardMedia className="h-[min(64vh,320px)]"><C.CutoutCardImage src={photo} alt="Open landscape"/><C.CutoutCardOverlay/><C.CutoutCardInsetLabel className="bottom-0 left-0 rounded-tr-3xl bg-white px-5 py-3 font-medium"><C.CutoutCorner className="absolute -scale-x-100 bottom-full left-0 text-white"/><C.CutoutCorner className="absolute -scale-x-100 bottom-0 left-full text-white"/>Field notes</C.CutoutCardInsetLabel><C.CutoutCardAction className="right-4 top-4 rounded-full bg-white px-4 py-3">↗</C.CutoutCardAction></C.CutoutCardMedia></C.CutoutCard>
}
