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
export const ButtonGroup = ({ orientation, ...props }) => (
  <div className="flex items-center gap-2" {...props} />
);
export const ButtonGroupText = Button;
