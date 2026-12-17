import React from "react"
import Demo from "./simple-carousel.tsx"

const photos = [
  "./assets/1464822759023-fed622ff2c3b.jpg",
  "./assets/1470770841072-f978cf4d019e.jpg",
  "./assets/1500530855697-b586d89ba3ee.jpg",
]

export default function Index() {
  return (
    <div className="relative flex h-[78dvh] w-[92vw] cursor-pointer items-center justify-center overflow-hidden rounded-xl text-[min(14vw,22dvh)] font-bold leading-tight tracking-tight">
      <Demo draggable slowdownOnHover baseVelocity={55} className="w-full">
        {photos.map(photo => <img key={photo} src={photo} draggable={false} alt="" className="mr-3 h-[56dvh] w-[36vw] rounded-xl object-cover" />)}
      </Demo>
    </div>
  )
}
