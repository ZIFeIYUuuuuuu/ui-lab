import React from "react"
import {mountReactDemo} from "../../_shared/mount-react.jsx"
import * as UI from "./hover-video-player"

window.React = React

const format = document.createElement("video").canPlayType("video/webm") ? "webm" : "mp4"
const response = await fetch(`./assets/flower.${format}`)
const videoUrl = URL.createObjectURL(await response.blob())
window.addEventListener("pagehide", event => {
  if (!event.persisted) URL.revokeObjectURL(videoUrl)
})
function Demo(){
  return <UI.HoverVideoPlayer className="w-[480px] aspect-video rounded-xl" videoSrc={videoUrl} thumbnailSrc="./assets/photo.jpg" muted enableControls/>
}
mountReactDemo(Demo)
