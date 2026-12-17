import React from "react"
import * as UI from "radix-ui"
export const Accordion = UI.Accordion.Root
export const AccordionContent = UI.Accordion.Content
export const AccordionItem = UI.Accordion.Item
export const AccordionTrigger = UI.Accordion.Trigger
export const Badge = ({variant,...props})=><span data-badge="" {...props}/>
export const Button = ({variant,size,asChild,...props}) => {const Tag=asChild?UI.Slot.Root:"button"; return <Tag data-variant={variant} {...props}/>}
export const Select = UI.Select.Root
export const SelectContent = ({children,...props})=><UI.Select.Content {...props}><UI.Select.Viewport>{children}</UI.Select.Viewport></UI.Select.Content>
export const SelectItem = ({children,...props})=><UI.Select.Item {...props}><UI.Select.ItemText>{children}</UI.Select.ItemText></UI.Select.Item>
export const SelectTrigger = UI.Select.Trigger
export const SelectValue = UI.Select.Value
