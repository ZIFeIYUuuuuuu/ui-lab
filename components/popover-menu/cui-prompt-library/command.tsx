import { Command as C } from "cmdk";
export const Command = C,
  CommandEmpty = C.Empty,
  CommandGroup = C.Group,
  CommandInput = (props) => (
    <C.Input {...props} className={"w-full border-b p-3 " + props.className} />
  ),
  CommandItem = C.Item,
  CommandList = C.List,
  CommandSeparator = C.Separator;
