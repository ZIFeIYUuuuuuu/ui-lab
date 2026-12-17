import React from "react"
import { LogoTimeline as Demo } from "./logo-timeline.tsx"
import "./style.css"

export default function Index() {
  return <main><Demo title="Integrations" height="h-[360px]" items={Array.from({length:12}, (_, index) => ({label:["Apple","GitHub","OpenAI","React"][index%4],icon:["apple","gitHub","openai","react"][index%4],row:index%3+1,animationDelay:-index*3,animationDuration:16}))} /></main>
}
