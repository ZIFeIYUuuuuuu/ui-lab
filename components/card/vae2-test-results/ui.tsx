export const Badge = ({ variant, className, ...props }) => (
  <span
    className={"inline-flex items-center bg-muted px-2 py-1 " + className}
    {...props}
  />
);
export {
  Root as Collapsible,
  Trigger as CollapsibleTrigger,
  Content as CollapsibleContent,
} from "@radix-ui/react-collapsible";
