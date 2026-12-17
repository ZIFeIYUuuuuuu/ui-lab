import React from "react"
import * as C from "./dither-image.tsx"
import "./demo.css"
import photo from "./assets/1464822759023-fed622ff2c3b.jpg"

export default function Demo() {
  return <C.DitherImage className="w-[84vw]"><C.DitherImageFrame size="lg" aspectRatio="video" className="rounded-2xl"><C.DitherImageContent src={photo} alt="Mountain ridge" fill /></C.DitherImageFrame></C.DitherImage>
}
