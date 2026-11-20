"use client";

import { Moon, Search, Sun } from "lucide-react";
import { useRouter } from "next/navigation";
import { useTheme } from "next-themes";
import { useEffect, useState } from "react";
import { Button } from "@ui-lab/ui/button";
import { CommandMenu } from "@ui-lab/ui/command-menu";
import { Tooltip, TooltipContent, TooltipTrigger } from "@ui-lab/ui/tooltip";
import { sections } from "./sections";

const destinations = [
  { label: "Overview", href: "/" },
  ...sections.map(({ title, slug }) => ({ label: title, href: `/${slug}` })),
  { label: "Local Agent", href: "/connect" },
];

export function WorkspaceControls() {
  const { resolvedTheme, setTheme } = useTheme();
  const router = useRouter();
  const [commandOpen, setCommandOpen] = useState(false);

  useEffect(() => {
    function handleShortcut(event: KeyboardEvent) {
      if (!event.defaultPrevented && !event.isComposing && !event.repeat && (event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setCommandOpen((open) => !open);
      }
    }

    window.addEventListener("keydown", handleShortcut);
    return () => window.removeEventListener("keydown", handleShortcut);
  }, []);

  return (
    <>
      <CommandMenu
        open={commandOpen}
        onOpenChange={setCommandOpen}
        items={destinations.map(({ label, href }) => ({ label, onSelect: () => router.push(href) }))}
        trigger={
          <Button variant="ghost" size="icon" aria-label="Open command menu" aria-keyshortcuts="Control+K Meta+K">
            <Search aria-hidden="true" />
          </Button>
        }
      />
      <Tooltip>
        <TooltipTrigger asChild>
          <Button
            variant="ghost"
            size="icon"
            aria-label="Toggle color theme"
            onClick={() => setTheme(resolvedTheme === "light" ? "dark" : "light")}
          >
            <Sun className="hidden dark:block" aria-hidden="true" />
            <Moon className="dark:hidden" aria-hidden="true" />
          </Button>
        </TooltipTrigger>
        <TooltipContent>Toggle color theme</TooltipContent>
      </Tooltip>
    </>
  );
}
