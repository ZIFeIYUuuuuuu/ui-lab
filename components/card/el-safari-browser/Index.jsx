import React from "react"
import { Safari as Demo } from "./safari-browser.tsx"
import photo from "./assets/0.jpg"
import "./style.css"

export default function Index() {
  return <main><Demo src={photo} url="unsplash.com" width={700} height={438} /></main>
}
