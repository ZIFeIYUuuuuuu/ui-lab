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
import { ChevronDown } from "lucide-react";
function ScrollButton({
  className,
  isAtBottom,
  scrollToBottom,
  variant = "outline",
  size = "sm",
  ...props
}) {
  return (
    <Button
      variant={variant}
      size={size}
      className={cn(
        "h-10 w-10 rounded-full transition-all duration-150 ease-out",
        !isAtBottom
          ? "translate-y-0 scale-100 opacity-100"
          : "pointer-events-none translate-y-4 scale-95 opacity-0",
        className,
      )}
      onClick={() => scrollToBottom()}
      {...props}
    >
      <ChevronDown className="h-5 w-5" />
    </Button>
  );
}
export { ScrollButton };
export default function Demo() {
  const ref = React.useRef(null),
    [bottom, set] = React.useState(true);
  React.useLayoutEffect(() => {
    ref.current.scrollTop = ref.current.scrollHeight;
  }, []);
  return (
    <section className="relative w-full max-w-md">
      <div
        ref={ref}
        tabIndex={0}
        onScroll={({ currentTarget: e }) =>
          set(e.scrollHeight - e.clientHeight - e.scrollTop < 2)
        }
        style={{ height: "min(70dvh,360px)" }}
        className="overflow-auto"
      >
        {Array.from({ length: 20 }, (_, i) => (
          <article key={i} className="border-b border-zinc-200 p-3">
            <strong>Item {i + 1}</strong>
            <p className="text-sm text-zinc-500">
              This is a sample item to demonstrate scrolling behavior.
            </p>
          </article>
        ))}
      </div>
      <ScrollButton
        aria-label="Scroll to bottom"
        tabIndex={bottom ? -1 : 0}
        isAtBottom={bottom}
        scrollToBottom={() =>
          ref.current.scrollTo({
            top: ref.current.scrollHeight,
            behavior: "smooth",
          })
        }
        className="absolute bottom-3 right-3"
      />
    </section>
  );
}
