// Adapted from Vercel AI Elements. Copyright 2023 Vercel, Inc. Apache-2.0.
import React from "react";
import { cn } from "../../_shared/cn.js";
import { Root as Collapsible, Trigger as CollapsibleTrigger, Content as CollapsibleContent } from "@radix-ui/react-collapsible";
const Button = ({ variant, size, className, ...props }) => <button type="button" className={cn("inline-flex items-center justify-center gap-2 rounded-md px-3 py-2 text-sm hover:bg-zinc-100", className)} {...props} />;
const cardPart = (tag, base) => ({ className, ...props }) => React.createElement(tag, { className: cn(base, className), ...props });
const Card = cardPart("section", "rounded-xl border bg-white py-4 space-y-3");
const CardHeader = cardPart("header", "flex justify-between px-4");
const CardTitle = cardPart("h3", "font-semibold");
const CardDescription = cardPart("p", "text-sm text-zinc-500");
const CardContent = cardPart("div", "px-4 text-sm");
const CardAction = "div";
const CardFooter = cardPart("footer", "px-4");
const Shimmer = ({ children }) => <span className="animate-pulse">{children}</span>;
import { ChevronsUpDownIcon } from "lucide-react";
import { createContext, useContext, useMemo } from "react";
const PlanContext = createContext(null);
const usePlan = () => {
  const context = useContext(PlanContext);
  if (!context) {
    throw new Error("Plan components must be used within Plan");
  }
  return context;
};
const Plan = ({
  className,
  isStreaming = false,
  children,
  ...props
}) => {
  const contextValue = useMemo(() => ({ isStreaming }), [isStreaming]);
  return <PlanContext.Provider value={contextValue}>
      <Collapsible asChild data-slot="plan" {...props}>
        <Card className={cn("shadow-none", className)}>{children}</Card>
      </Collapsible>
    </PlanContext.Provider>;
};
const PlanHeader = ({ className, ...props }) => <CardHeader
  className={cn("flex items-start justify-between", className)}
  data-slot="plan-header"
  {...props}
/>;
const PlanTitle = ({ children, ...props }) => {
  const { isStreaming } = usePlan();
  return <CardTitle data-slot="plan-title" {...props}>
      {isStreaming ? <Shimmer>{children}</Shimmer> : children}
    </CardTitle>;
};
const PlanDescription = ({
  className,
  children,
  ...props
}) => {
  const { isStreaming } = usePlan();
  return <CardDescription
    className={cn("text-balance", className)}
    data-slot="plan-description"
    {...props}
  >
      {isStreaming ? <Shimmer>{children}</Shimmer> : children}
    </CardDescription>;
};
const PlanAction = (props) => <CardAction data-slot="plan-action" {...props} />;
const PlanContent = (props) => <CollapsibleContent asChild>
    <CardContent data-slot="plan-content" {...props} />
  </CollapsibleContent>;
const PlanFooter = (props) => <CardFooter data-slot="plan-footer" {...props} />;
const PlanTrigger = ({ className, ...props }) => <CollapsibleTrigger asChild>
    <Button
  className={cn("size-8", className)}
  data-slot="plan-trigger"
  size="icon"
  variant="ghost"
  {...props}
>
      <ChevronsUpDownIcon className="size-4" />
      <span className="sr-only">Toggle plan</span>
    </Button>
  </CollapsibleTrigger>;
function Demo() {
  return <Plan><PlanHeader><div><PlanTitle>Rewrite AI Elements to SolidJS</PlanTitle><PlanDescription>Migrate components and preserve their public API.</PlanDescription></div><PlanTrigger /></PlanHeader><PlanContent><ol className="list-inside list-decimal"><li>Set up SolidJS</li><li>Migrate components</li><li>Verify compatibility</li></ol></PlanContent></Plan>;
}
export {
  Plan,
  PlanAction,
  PlanContent,
  PlanDescription,
  PlanFooter,
  PlanHeader,
  PlanTitle,
  PlanTrigger,
  Demo as default
};
