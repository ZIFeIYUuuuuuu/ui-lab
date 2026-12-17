import React from "react"
import { MacbookPro as Demo } from "./macbook-pro.tsx"
import photo from "./assets/0.jpg"
import "./style.css"

export default function Index() {
  return <main><Demo src={photo} /></main>
}
