import React from "react"
import * as Kit from "./scroll-button.tsx"
import * as Chat from "../../card/pk2-chat-container/chat-container.tsx"
export default function Demo() {

  return <main><Chat.ChatContainerRoot className="relative h-48" initial={false}>
      <Chat.ChatContainerContent className="gap-4">
        {["湖面倒影怎么拍？","选无风的早晨。","镜头怎么选？","先用广角保留前景。","需要三脚架吗？","长曝光时建议使用。","如何控制反光？","缓慢旋转偏振镜。"].map((line,index)=><p className={index%2?"self-start":"self-end rounded-xl bg-zinc-100 px-3 py-2"} key={line}>{line}</p>)}
      </Chat.ChatContainerContent>
      <Kit.ScrollButton aria-label="回到底部" className="absolute bottom-2 left-1/2 -translate-x-1/2"/>
    </Chat.ChatContainerRoot></main>
}
