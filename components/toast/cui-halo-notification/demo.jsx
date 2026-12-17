import React from "react"
import { createRoot } from "react-dom/client"
import * as C from "./halo-notification.tsx"

globalThis.React = React

function Demo() {
  const [active, setActive] = React.useState(false)
  const toggle = () => setActive(previous => !previous)

  if (active) return <button onClick={toggle}>Show notification</button>
  return <main><C.HaloPolishedNotification title="Export complete" description="Your video is ready." onDismiss={toggle} rimVariant="success"/></main>
}

createRoot(document.getElementById("root")).render(<Demo />)
