import { Slot } from "@radix-ui/react-slot";
export function Button({ asChild, variant, size, className = "", ...props }) {
  const Element = asChild ? Slot : "button";
  return (
    <Element
      className={
        "inline-flex items-center justify-center gap-2 rounded-md p-2 " +
        (variant === "outline" ? "border " : "") +
        className
      }
      {...props}
    />
  );
}
import { Command } from "cmdk";
export { Command };
export const {
  Input: CommandInput,
  List: CommandList,
  Item: CommandItem,
  Group: CommandGroup,
  Empty: CommandEmpty,
  Dialog: CommandDialog,
  Separator: CommandSeparator,
} = Command;
export const CommandShortcut = "span";
export {
  Root as Dialog,
  Trigger as DialogTrigger,
  Title as DialogTitle,
  Content as DialogContent,
} from "@radix-ui/react-dialog";
export { LoaderCircle as Spinner } from "lucide-react";
