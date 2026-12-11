/* MIT License

Copyright (c) 2025 Julien Thibeaut

Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE. app/page.tsx */
import { cn } from "../../_shared/cn.js";
function Button({ variant = "default", size, className, ...props }) {
  return (
    <button
      className={cn(
        "inline-flex items-center justify-center rounded-md px-3 text-sm font-medium",
        variant === "default"
          ? "bg-zinc-900 py-2 text-white"
          : variant === "outline"
            ? "border border-zinc-200 bg-white shadow-xs"
            : "hover:bg-zinc-100",
        className,
      )}
      {...props}
    />
  );
}
import { ShieldCheck } from "lucide-react";
import { AlertCircle, AlertTriangle, Info } from "lucide-react";
import React from "react";
const systemMessageVariants = ({ variant, fill }) =>
  cn(
    "flex flex-row items-center gap-3 rounded-[12px] border py-2 pr-2 pl-3",
    {
      action: fill
        ? "bg-zinc-100 border-transparent text-zinc-700"
        : "border-zinc-200 text-zinc-700",
      error: fill
        ? "bg-red-100 border-transparent text-red-700"
        : "border-red-600 text-red-700",
      warning: fill
        ? "bg-amber-100 border-transparent text-amber-700"
        : "border-amber-600 text-amber-700",
    }[variant],
  );
export function SystemMessage({
  children,
  variant = "action",
  fill = false,
  icon,
  isIconHidden = false,
  cta,
  className,
  ...props
}) {
  const getDefaultIcon = () => {
    if (isIconHidden) return null;
    switch (variant) {
      case "error":
        return <AlertCircle className="size-4" />;
      case "warning":
        return <AlertTriangle className="size-4" />;
      default:
        return <Info className="size-4" />;
    }
  };
  const getIconToShow = () => {
    if (isIconHidden) return null;
    if (icon) return icon;
    return getDefaultIcon();
  };
  const shouldShowIcon = getIconToShow() !== null;
  return (
    <div
      className={cn(systemMessageVariants({ variant, fill }), className)}
      {...props}
    >
      <div className="flex flex-1 flex-row items-center gap-3 leading-normal">
        {shouldShowIcon && (
          <div className="flex h-[1lh] shrink-0 items-center justify-center self-start">
            {getIconToShow()}
          </div>
        )}

        <div
          className={cn(
            "flex min-w-0 flex-1 items-center",
            shouldShowIcon ? "gap-3" : "gap-0",
          )}
        >
          <div className="text-sm">{children}</div>
        </div>
      </div>

      {cta && (
        <Button variant="default" size="sm" onClick={cta.onClick}>
          {cta.label}
        </Button>
      )}
    </div>
  );
}
export default function Demo() {
  const [open, set] = React.useState(false);
  return (
    <SystemMessage
      fill
      icon={<ShieldCheck size={16} />}
      cta={{
        label: open ? "Back" : "Review policy",
        onClick: () => set(!open),
      }}
    >
      {open
        ? "A teammate must approve the final response before it can be sent to the customer."
        : "This workspace enforces human review."}
    </SystemMessage>
  );
}
