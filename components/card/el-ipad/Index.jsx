import React from "react"
import { Ipad as Demo } from "./ipad.tsx"
import photo from "./assets/0.jpg"
import "./style.css"

export default function Index() {
  return <main><Demo src={photo} /></main>
}
