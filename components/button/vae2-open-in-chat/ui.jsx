import React from "react"
import * as UI from "radix-ui"
export const Button = ({variant,size,asChild,...props}) => {const Tag=asChild?UI.Slot.Root:"button"; return <Tag data-variant={variant} {...props}/>}
export const DropdownMenu = UI.DropdownMenu.Root
export const DropdownMenuContent = UI.DropdownMenu.Content
export const DropdownMenuItem = UI.DropdownMenu.Item
export const DropdownMenuLabel = UI.DropdownMenu.Label
export const DropdownMenuSeparator = UI.DropdownMenu.Separator
export const DropdownMenuTrigger = UI.DropdownMenu.Trigger
