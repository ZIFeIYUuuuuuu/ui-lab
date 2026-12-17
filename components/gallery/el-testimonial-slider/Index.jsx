import React from "react"
import Demo from "./testimonal-slider.tsx"
import photo from "./assets/0.jpg"
import portrait from "./assets/1.jpg"
import "./style.css"

export default function Index() {
  return <main><Demo testimonials={[{img:photo,name:"Maya",role:"Photographer",quote:"The best light arrives just before the city wakes."},{img:portrait,name:"Leo",role:"Designer",quote:"I look for the quiet details that hold a scene together."}]} /></main>
}
