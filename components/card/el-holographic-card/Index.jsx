import React from "react"
import Demo from "./holographic-card.tsx"
import photo from "./assets/0.jpg"
import "./style.css"

export default function Index() {
  return <main><Demo imageSrc={photo} topText="ALPINE" bottomText="Nº 01" /></main>
}
