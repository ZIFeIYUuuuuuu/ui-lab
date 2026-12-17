import React from "react"
import { Iphone17Pro as Demo } from "./iphone-17-pro.tsx"
import photo from "./assets/0.jpg"
import "./style.css"

export default function Index() {
  return <main><Demo src={photo} /></main>
}
