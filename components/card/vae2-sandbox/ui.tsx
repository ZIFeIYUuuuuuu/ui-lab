export {
  Root as Collapsible,
  Trigger as CollapsibleTrigger,
  Content as CollapsibleContent,
} from "@radix-ui/react-collapsible";
export {
  Root as Tabs,
  Trigger as TabsTrigger,
  List as TabsList,
  Content as TabsContent,
} from "@radix-ui/react-tabs";
export const Badge = ({ variant, className, ...props }) => (
  <span
    className={"inline-flex items-center bg-muted px-2 py-1 " + className}
    {...props}
  />
);
