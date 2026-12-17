import React from "react"
import * as Kit from "./image.tsx"

export default function Demo() {
  const [photo, setPhoto] = React.useState()
  React.useEffect(() => {
    fetch(new URL("./assets/lake.jpg", import.meta.url))
      .then(response => response.arrayBuffer())
      .then(buffer => setPhoto(new Uint8Array(buffer)))
  }, [])
  return <main>{photo&&<Kit.Image uint8Array={photo} mediaType="image/jpeg" alt="山间湖畔小屋" className="max-h-[72vh] rounded-2xl object-cover"/>}</main>
}
