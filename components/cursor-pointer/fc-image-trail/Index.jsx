import React from "react"
import Demo, { ImageTrailItem } from "./image-trail.tsx"

const photos = [
  "./assets/1464822759023-fed622ff2c3b.jpg",
  "./assets/1470770841072-f978cf4d019e.jpg",
  "./assets/1500530855697-b586d89ba3ee.jpg",
]

const TrailSurface = React.forwardRef(function TrailSurface({ children, ...props }, ref) {
  return (
    <div {...props} ref={ref}>
      {children.map((group, index) => (
        <React.Fragment key={index}>{group.props.children}</React.Fragment>
      ))}
    </div>
  )
})

export default function Index() {
  return (
    <div className="relative flex h-[78dvh] w-[92vw] cursor-pointer items-center justify-center overflow-hidden rounded-xl text-[min(14vw,22dvh)] font-bold leading-tight tracking-tight">
      <span className="absolute">Explore</span>
      <Demo as={TrailSurface} threshold={42} keyframes={{ opacity: [0, 1, 1, 0], scale: [0.6, 1, 1, 0.7] }} keyframesOptions={{ duration: 1.2 }}>
        {photos.map(photo => (
          <ImageTrailItem key={photo}>
            <img src={photo} alt="" className="h-[34dvh] w-[22vw] rounded-lg object-cover" />
          </ImageTrailItem>
        ))}
      </Demo>
    </div>
  )
}
