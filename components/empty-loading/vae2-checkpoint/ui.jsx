import React from "react"
import * as UI from "radix-ui"
export const Button = ({variant,size,asChild,...props}) => {const Tag=asChild?UI.Slot.Root:"button"; return <Tag data-variant={variant} {...props}/>}
export const Separator = "hr"
export const Tooltip = props=><UI.Tooltip.Provider><UI.Tooltip.Root {...props}/></UI.Tooltip.Provider>
export const TooltipContent = UI.Tooltip.Content
export const TooltipTrigger = UI.Tooltip.Trigger
