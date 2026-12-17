import React from "react"
import { mountReactDemo } from "../../_shared/mount-react.jsx"
import { AvatarCircles } from "./avatar-circles.tsx"

function Demo() {
  return (
    <AvatarCircles numPeople={8} avatarUrls={[44,32,68,46,17].map(id => ({imageUrl: `./assets/${id}.jpg`, profileUrl: `./assets/${id}.jpg`}))} />
  )
}

mountReactDemo(Demo)
