// Adapted from Vercel AI Elements. Copyright 2023 Vercel, Inc. Apache-2.0.
import React from "react";
import { cn } from "../../_shared/cn.js";
const Button = ({ variant, size, className, ...props }) => <button type="button" className={cn("inline-flex items-center justify-center gap-2 rounded-md px-3 py-2 text-sm hover:bg-zinc-100", className)} {...props} />;
import * as Tips from "@radix-ui/react-tooltip";
const Tooltip = ({ children }) => <Tips.Provider><Tips.Root>{children}</Tips.Root></Tips.Provider>;
const TooltipTrigger = Tips.Trigger;
const TooltipContent = (props) => <Tips.Content className="rounded bg-black px-2 py-1 text-xs text-white" {...props} />;
const Separator = () => <hr className="grow" />;
import { BookmarkIcon } from "lucide-react";
const Checkpoint = ({
  className,
  children,
  ...props
}) => <div
  className={cn(
    "flex items-center gap-0.5 overflow-hidden text-muted-foreground",
    className
  )}
  {...props}
>
    {children}
    <Separator />
  </div>;
const CheckpointIcon = ({
  className,
  children,
  ...props
}) => children ?? <BookmarkIcon className={cn("size-4 shrink-0", className)} {...props} />;
const CheckpointTrigger = ({
  children,
  variant = "ghost",
  size = "sm",
  tooltip,
  ...props
}) => tooltip ? <Tooltip>
      <TooltipTrigger asChild>
        <Button size={size} type="button" variant={variant} {...props}>
          {children}
        </Button>
      </TooltipTrigger>
      <TooltipContent align="start" side="bottom">
        {tooltip}
      </TooltipContent>
    </Tooltip> : <Button size={size} type="button" variant={variant} {...props}>
      {children}
    </Button>;
function Demo() {
  const [restored, set] = React.useState(false);
  return <section className="space-y-3"><p>Workspace plan saved.</p><Checkpoint><CheckpointIcon /><CheckpointTrigger tooltip="Restore the saved workspace" onClick={() => set(true)}>Restore checkpoint</CheckpointTrigger></Checkpoint>{!restored ? <p className="text-sm text-zinc-500">Unsaved revision</p> : <Button onClick={() => set(false)}>Create revision</Button>}</section>;
}
export {
  Checkpoint,
  CheckpointIcon,
  CheckpointTrigger,
  Demo as default
};
