import React from "react"
import * as UI from "radix-ui"
export const Button = ({variant,size,asChild,...props}) => {const Tag=asChild?UI.Slot.Root:"button"; return <Tag data-variant={variant} {...props}/>}
export const ButtonGroup = "span"
export const ButtonGroupText = "span"
export const Tooltip = props=><UI.Tooltip.Provider><UI.Tooltip.Root {...props}/></UI.Tooltip.Provider>
export const TooltipContent = UI.Tooltip.Content
export const TooltipProvider = UI.Tooltip.Provider
export const TooltipTrigger = UI.Tooltip.Trigger
