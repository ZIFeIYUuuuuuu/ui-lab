import React from "react"
import { mountReactDemo } from "../../_shared/mount-react.jsx"
import { AnimatedCircularProgressBar } from "./animated-circular-progress-bar.tsx"

function Demo() {
  const [value, setValue] = React.useState(65)
  React.useEffect(() => {
    const timer = setInterval(() => setValue(current => (current + 10) % 105), 1500)
    return () => clearInterval(timer)
  }, [])
  return (
    <AnimatedCircularProgressBar value={value} gaugePrimaryColor="#4f46e5" gaugeSecondaryColor="#e0e7ff" />
  )
}

mountReactDemo(Demo)
