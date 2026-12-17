import React from "react"
import { Browser as Demo } from "./browser.tsx"
import photo from "./assets/0.jpg"
import "./style.css"

export default function Index() {
  return <main><Demo image={photo} /></main>
}
