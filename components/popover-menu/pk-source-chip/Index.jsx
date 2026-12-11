import React from "react";
/* MIT License

Copyright (c) 2025 Julien Thibeaut

Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE. app/page.tsx */
import { cn } from "../../_shared/cn.js";
import {
  Root as HoverCard,
  Trigger as HoverCardTrigger,
  Content as HoverCardContent,
} from "@radix-ui/react-hover-card";
import { Globe } from "lucide-react";
import { createContext, useContext } from "react";
const SourceContext = createContext(null);
function useSourceContext() {
  const ctx = useContext(SourceContext);
  if (!ctx) throw new Error("Source.* must be used inside <Source>");
  return ctx;
}
export function Source({ href, children }) {
  let domain = "";
  try {
    domain = new URL(href).hostname;
  } catch {
    domain = href.split("/").pop() || href;
  }
  return (
    <SourceContext.Provider value={{ href, domain }}>
      <HoverCard openDelay={150} closeDelay={0}>
        {children}
      </HoverCard>
    </SourceContext.Provider>
  );
}
export function SourceTrigger({ label, showFavicon = false, className }) {
  const { href, domain } = useSourceContext();
  const labelToShow = label ?? domain.replace("www.", "");
  return (
    <HoverCardTrigger asChild>
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        className={cn(
          "bg-muted text-muted-foreground hover:bg-muted-foreground/30 hover:text-primary inline-flex h-5 max-w-32 items-center gap-1 overflow-hidden rounded-full py-0 text-xs no-underline transition-colors duration-150",
          showFavicon ? "pr-2 pl-1" : "px-1",
          className,
        )}
      >
        {showFavicon && <Globe size={14} />}
        <span className="truncate tabular-nums text-center font-normal">
          {labelToShow}
        </span>
      </a>
    </HoverCardTrigger>
  );
}
export function SourceContent({ title, description, className }) {
  const { href, domain } = useSourceContext();
  return (
    <HoverCardContent
      sideOffset={4}
      collisionPadding={8}
      className={cn(
        "w-80 rounded-xl border border-zinc-200 bg-white p-0 shadow-sm",
        className,
      )}
    >
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        className="flex flex-col gap-2 p-3"
      >
        <div className="flex items-center gap-1.5">
          <Globe size={14} />
          <div className="text-primary truncate text-sm">
            {domain.replace("www.", "")}
          </div>
        </div>
        <div className="line-clamp-2 text-sm font-medium">{title}</div>
        <div className="text-muted-foreground line-clamp-2 text-sm">
          {description}
        </div>
      </a>
    </HoverCardContent>
  );
}
export default function Demo() {
  return (
    <div className="flex flex-wrap justify-center gap-2">
      <Source href="https://ibelick.com">
        <SourceTrigger showFavicon />
        <SourceContent
          title="Ibelick"
          description="Julien Thibeaut (@Ibelick). Design Engineer passionate about crafting beautiful, functional interfaces and tools."
        />
      </Source>
      <Source href="https://www.google.com">
        <SourceTrigger showFavicon />
        <SourceContent
          title="Google"
          description="Search the world's information, including webpages, images, videos and more. Google has many special features to help you find exactly what you're looking for."
        />
      </Source>
      <Source href="https://www.figma.com">
        <SourceTrigger showFavicon />
        <SourceContent
          title="Figma"
          description="Figma is the leading collaborative design tool for building meaningful products. Seamlessly design, prototype, develop, and collect feedback in a single platform."
        />
      </Source>
      <Source href="https://github.com/ibelick/prompt-kit">
        <SourceTrigger showFavicon />
        <SourceContent
          title="Core building blocks for AI apps. High-quality, accessible, and customizable components for AI interfaces."
          description="Customizable, high-quality components for AI applications. Build chat experiences, AI agents, autonomous assistants, and more, quickly and beautifully."
        />
      </Source>
      <Source href="https://www.wikipedia.org">
        <SourceTrigger showFavicon />
        <SourceContent
          title="Wikipedia"
          description="Welcome to Wikipedia. ,. the free encyclopedia that anyone can edit. 107,267 active editors; 7,034,015 articles in English. From today's featured article."
        />
      </Source>
    </div>
  );
}
