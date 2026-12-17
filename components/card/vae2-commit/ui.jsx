import React from "react"
import * as UI from "radix-ui"
export const Avatar = UI.Avatar.Root
export const AvatarFallback = UI.Avatar.Fallback
export const Button = ({variant,size,asChild,...props}) => {const Tag=asChild?UI.Slot.Root:"button"; return <Tag data-variant={variant} {...props}/>}
export const Collapsible = UI.Collapsible.Root
export const CollapsibleContent = UI.Collapsible.Content
export const CollapsibleTrigger = UI.Collapsible.Trigger
