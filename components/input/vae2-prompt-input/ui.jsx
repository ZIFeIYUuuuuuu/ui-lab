import React from "react"
import * as UI from "radix-ui"
import {Command as Menu} from "cmdk"
export const Command = Menu
export const CommandEmpty = Menu.Empty
export const CommandGroup = Menu.Group
export const CommandInput = Menu.Input
export const CommandItem = Menu.Item
export const CommandList = Menu.List
export const CommandSeparator = Menu.Separator
export const DropdownMenu = UI.DropdownMenu.Root
export const DropdownMenuContent = UI.DropdownMenu.Content
export const DropdownMenuItem = UI.DropdownMenu.Item
export const DropdownMenuTrigger = UI.DropdownMenu.Trigger
export const HoverCard = UI.HoverCard.Root
export const HoverCardContent = UI.HoverCard.Content
export const HoverCardTrigger = UI.HoverCard.Trigger
export const InputGroup = props=><div data-slot="input-group" {...props}/>
export const InputGroupAddon = "div"
export const InputGroupButton = ({variant,size,asChild,...props}) => {const Tag=asChild?UI.Slot.Root:"button"; return <Tag data-variant={variant} {...props}/>}
export const InputGroupTextarea = "textarea"
export const Select = UI.Select.Root
export const SelectContent = ({children,...props})=><UI.Select.Content {...props}><UI.Select.Viewport>{children}</UI.Select.Viewport></UI.Select.Content>
export const SelectItem = ({children,...props})=><UI.Select.Item {...props}><UI.Select.ItemText>{children}</UI.Select.ItemText></UI.Select.Item>
export const SelectTrigger = UI.Select.Trigger
export const SelectValue = UI.Select.Value
export const Spinner = props=><span {...props}>◌</span>
export const Tooltip = props=><UI.Tooltip.Provider><UI.Tooltip.Root {...props}/></UI.Tooltip.Provider>
export const TooltipContent = UI.Tooltip.Content
export const TooltipTrigger = UI.Tooltip.Trigger
