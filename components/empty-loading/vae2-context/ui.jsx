import React from "react"
import * as UI from "radix-ui"
export const Button = ({variant,size,asChild,...props}) => {const Tag=asChild?UI.Slot.Root:"button"; return <Tag data-variant={variant} {...props}/>}
export const HoverCard = UI.HoverCard.Root
export const HoverCardContent = UI.HoverCard.Content
export const HoverCardTrigger = UI.HoverCard.Trigger
export const Progress = props=><progress max="100" {...props}/>
