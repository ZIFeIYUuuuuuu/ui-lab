import React from "react"
import { mountReactDemo } from "../../_shared/mount-react.jsx"
import { ComicText } from "./comic-text.tsx"

function Demo() {
  return (
    <ComicText>POW!</ComicText>
  )
}

mountReactDemo(Demo)
