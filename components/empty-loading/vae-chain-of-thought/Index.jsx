// Adapted from Vercel AI Elements. Copyright 2023 Vercel, Inc. Apache-2.0.
import React from "react";
import { cn } from "../../_shared/cn.js";
import { Root as Collapsible, Trigger as CollapsibleTrigger, Content as CollapsibleContent } from "@radix-ui/react-collapsible";
const Badge = ({ variant, className, ...props }) => <span className={cn("inline-flex items-center gap-1 rounded-md bg-zinc-100 px-2 py-0.5 text-xs font-medium", className)} {...props} />;
function useControllableState({ defaultProp, onChange, prop }) {
  const [value, set] = React.useState(defaultProp);
  return [prop ?? value, (next) => {
    if (prop === void 0) set(next);
    onChange?.(next);
  }];
}
import { BrainIcon, ChevronDownIcon, DotIcon } from "lucide-react";
import { createContext, memo, useContext, useMemo } from "react";
const ChainOfThoughtContext = createContext(
  null
);
const useChainOfThought = () => {
  const context = useContext(ChainOfThoughtContext);
  if (!context) {
    throw new Error(
      "ChainOfThought components must be used within ChainOfThought"
    );
  }
  return context;
};
const ChainOfThought = memo(
  ({
    className,
    open,
    defaultOpen = false,
    onOpenChange,
    children,
    ...props
  }) => {
    const [isOpen, setIsOpen] = useControllableState({
      defaultProp: defaultOpen,
      onChange: onOpenChange,
      prop: open
    });
    const chainOfThoughtContext = useMemo(
      () => ({ isOpen, setIsOpen }),
      [isOpen, setIsOpen]
    );
    return <ChainOfThoughtContext.Provider value={chainOfThoughtContext}>
        <div className={cn("not-prose w-full space-y-4", className)} {...props}>
          {children}
        </div>
      </ChainOfThoughtContext.Provider>;
  }
);
const ChainOfThoughtHeader = memo(
  ({ className, children, ...props }) => {
    const { isOpen, setIsOpen } = useChainOfThought();
    return <Collapsible onOpenChange={setIsOpen} open={isOpen}>
        <CollapsibleTrigger
      className={cn(
        "flex w-full items-center gap-2 text-muted-foreground text-sm transition-colors hover:text-foreground",
        className
      )}
      {...props}
    >
          <BrainIcon className="size-4" />
          <span className="flex-1 text-left">
            {children ?? "Chain of Thought"}
          </span>
          <ChevronDownIcon
      className={cn(
        "size-4 transition-transform",
        isOpen ? "rotate-180" : "rotate-0"
      )}
    />
        </CollapsibleTrigger>
      </Collapsible>;
  }
);
const stepStatusStyles = {
  active: "text-foreground",
  complete: "text-muted-foreground",
  pending: "text-muted-foreground/50"
};
const ChainOfThoughtStep = memo(
  ({
    className,
    icon: Icon = DotIcon,
    label,
    description,
    status = "complete",
    children,
    ...props
  }) => <div
    className={cn(
      "flex gap-2 text-sm",
      stepStatusStyles[status],
      "fade-in-0 slide-in-from-top-2 animate-in",
      className
    )}
    {...props}
  >
      <div className="relative mt-0.5">
        <Icon className="size-4" />
        <div className="absolute top-7 bottom-0 left-1/2 -mx-px w-px bg-border" />
      </div>
      <div className="flex-1 space-y-2 overflow-hidden">
        <div>{label}</div>
        {description && <div className="text-muted-foreground text-xs">{description}</div>}
        {children}
      </div>
    </div>
);
const ChainOfThoughtSearchResults = memo(
  ({ className, ...props }) => <div
    className={cn("flex flex-wrap items-center gap-2", className)}
    {...props}
  />
);
const ChainOfThoughtSearchResult = memo(
  ({ className, children, ...props }) => <Badge
    className={cn("gap-1 px-2 py-0.5 font-normal text-xs", className)}
    variant="secondary"
    {...props}
  >
      {children}
    </Badge>
);
const ChainOfThoughtContent = memo(
  ({ className, children, ...props }) => {
    const { isOpen } = useChainOfThought();
    return <Collapsible open={isOpen}>
        <CollapsibleContent
      className={cn(
        "mt-2 space-y-3",
        "data-[state=closed]:fade-out-0 data-[state=closed]:slide-out-to-top-2 data-[state=open]:slide-in-from-top-2 text-popover-foreground outline-none data-[state=closed]:animate-out data-[state=open]:animate-in",
        className
      )}
      {...props}
    >
          {children}
        </CollapsibleContent>
      </Collapsible>;
  }
);
const ChainOfThoughtImage = memo(
  ({ className, children, caption, ...props }) => <div className={cn("mt-2 space-y-2", className)} {...props}>
      <div className="relative flex max-h-[22rem] items-center justify-center overflow-hidden rounded-lg bg-muted p-3">
        {children}
      </div>
      {caption && <p className="text-muted-foreground text-xs">{caption}</p>}
    </div>
);
ChainOfThought.displayName = "ChainOfThought";
ChainOfThoughtHeader.displayName = "ChainOfThoughtHeader";
ChainOfThoughtStep.displayName = "ChainOfThoughtStep";
ChainOfThoughtSearchResults.displayName = "ChainOfThoughtSearchResults";
ChainOfThoughtSearchResult.displayName = "ChainOfThoughtSearchResult";
ChainOfThoughtContent.displayName = "ChainOfThoughtContent";
ChainOfThoughtImage.displayName = "ChainOfThoughtImage";
function Demo() {
  return <ChainOfThought defaultOpen><ChainOfThoughtHeader /><ChainOfThoughtContent><ChainOfThoughtStep label="Search project documentation" status="complete"><ChainOfThoughtSearchResults><ChainOfThoughtSearchResult>Project guide</ChainOfThoughtSearchResult></ChainOfThoughtSearchResults></ChainOfThoughtStep><ChainOfThoughtStep label="Compare component APIs" status="active" /><ChainOfThoughtStep label="Summarize findings" status="pending" /></ChainOfThoughtContent></ChainOfThought>;
}
export {
  ChainOfThought,
  ChainOfThoughtContent,
  ChainOfThoughtHeader,
  ChainOfThoughtImage,
  ChainOfThoughtSearchResult,
  ChainOfThoughtSearchResults,
  ChainOfThoughtStep,
  Demo as default
};
