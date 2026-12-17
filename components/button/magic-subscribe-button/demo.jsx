import React from "react"
import { mountReactDemo } from "../../_shared/mount-react.jsx"
import { AnimatedSubscribeButton } from "./animated-subscribe-button.tsx"

function Demo() {
  return (
    <AnimatedSubscribeButton className="bg-black text-white"><span>Subscribe</span><span>✓ Subscribed</span></AnimatedSubscribeButton>
  )
}

mountReactDemo(Demo)
