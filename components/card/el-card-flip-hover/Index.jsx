import React from "react"
import { CardFlipHover as Demo } from "./card-flip-hover.tsx"
import photo from "./assets/0.jpg"
import "./style.css"

export default function Index() {
  return <main><Demo imageUrl={photo} /></main>
}
