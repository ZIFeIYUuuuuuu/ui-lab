import React from "react"
import * as C from "./texture-card.tsx"
import "./demo.css"

export default function Demo() {
  return <C.TextureCardStyled className="w-80"><C.TextureCardHeader><C.TextureCardTitle>Studio membership</C.TextureCardTitle><C.TextureCardDescription>Annual plan</C.TextureCardDescription></C.TextureCardHeader><C.TextureSeparator/><C.TextureCardContent className="flex items-center justify-between pt-5"><strong className="text-2xl text-black">$120</strong>12 months</C.TextureCardContent></C.TextureCardStyled>
}
