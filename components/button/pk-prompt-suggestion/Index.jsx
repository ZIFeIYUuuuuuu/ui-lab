/* MIT License

Copyright (c) 2025 Julien Thibeaut

Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE. app/page.tsx */
import { cn } from "../../_shared/cn.js";
import React from "react";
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
function PromptSuggestion({
  children,
  variant,
  size,
  className,
  highlight,
  ...props
}) {
  const isHighlightMode = highlight !== void 0 && highlight.trim() !== "";
  const content = typeof children === "string" ? children : "";
  if (!isHighlightMode) {
    return (
      <Button
        variant={variant || "outline"}
        size={size || "lg"}
        className={cn("rounded-full", className)}
        {...props}
      >
        {children}
      </Button>
    );
  }
  if (!content) {
    return (
      <Button
        variant={variant || "ghost"}
        size={size || "sm"}
        className={cn(
          "w-full cursor-pointer justify-start rounded-xl py-2",
          "hover:bg-accent",
          className,
        )}
        {...props}
      >
        {children}
      </Button>
    );
  }
  const trimmedHighlight = highlight.trim();
  const contentLower = content.toLowerCase();
  const highlightLower = trimmedHighlight.toLowerCase();
  const shouldHighlight = contentLower.includes(highlightLower);
  return (
    <Button
      variant={variant || "ghost"}
      size={size || "sm"}
      className={cn(
        "w-full cursor-pointer justify-start gap-0 rounded-xl py-2",
        "hover:bg-accent",
        className,
      )}
      {...props}
    >
      {shouldHighlight ? (
        (() => {
          const index = contentLower.indexOf(highlightLower);
          if (index === -1)
            return (
              <span className="text-muted-foreground whitespace-pre-wrap">
                {content}
              </span>
            );
          const actualHighlightedText = content.substring(
            index,
            index + highlightLower.length,
          );
          const before = content.substring(0, index);
          const after = content.substring(index + actualHighlightedText.length);
          return (
            <>
              {before && (
                <span className="text-muted-foreground whitespace-pre-wrap">
                  {before}
                </span>
              )}
              <span className="text-primary font-medium whitespace-pre-wrap">
                {actualHighlightedText}
              </span>
              {after && (
                <span className="text-muted-foreground whitespace-pre-wrap">
                  {after}
                </span>
              )}
            </>
          );
        })()
      ) : (
        <span className="text-muted-foreground whitespace-pre-wrap">
          {content}
        </span>
      )}
    </Button>
  );
}
export { PromptSuggestion };
export default function Demo() {
  const [term, set] = React.useState("How to");
  return (
    <section className="w-full max-w-sm space-y-2">
      <input
        aria-label="Prompt"
        className="w-full rounded-lg border border-zinc-300 px-3 py-2"
        value={term}
        onChange={(e) => set(e.target.value)}
      />
      {[
        "How to create a React component",
        "How to optimize website performance",
        "How to implement dark mode in a web app",
      ].map((x) => (
        <PromptSuggestion key={x} highlight={term} onClick={() => set(x)}>
          {x}
        </PromptSuggestion>
      ))}
    </section>
  );
}
