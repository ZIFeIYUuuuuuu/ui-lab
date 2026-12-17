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
export {
  Root as Collapsible,
  Trigger as CollapsibleTrigger,
  Content as CollapsibleContent,
} from "@radix-ui/react-collapsible";
export const Input = "input";
export {
  Provider as TooltipProvider,
  Root as Tooltip,
  Trigger as TooltipTrigger,
  Content as TooltipContent,
} from "@radix-ui/react-tooltip";
