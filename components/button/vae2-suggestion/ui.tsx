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
import * as Scroll from "@radix-ui/react-scroll-area";
export const ScrollArea = ({ children, ...props }) => (
  <Scroll.Root {...props}>
    <Scroll.Viewport>{children}</Scroll.Viewport>
  </Scroll.Root>
);
export const ScrollBar = Scroll.Scrollbar;
