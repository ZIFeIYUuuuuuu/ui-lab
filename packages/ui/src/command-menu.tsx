"use client";

import type { ReactNode } from "react";
import { Command } from "cmdk";
import { Search, X } from "lucide-react";
import { Button } from "./button";
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from "./dialog";
import { isImeCompositionKey } from "./ime-composition";

export type CommandItem = {
  label: string;
  keywords?: string[];
  onSelect: () => void;
};

export function CommandMenu({ items, open, onOpenChange, trigger, title = "跳转到页面" }: {
  items: CommandItem[];
  open: boolean;
  onOpenChange: (open: boolean) => void;
  trigger: ReactNode;
  title?: string;
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogTrigger asChild>{trigger}</DialogTrigger>
      <DialogContent
        showCloseButton={false}
        className="block overflow-hidden p-0"
        onEscapeKeyDown={(event) => {
          if (isImeCompositionKey(event)) event.preventDefault();
        }}
      >
        <DialogTitle className="sr-only">{title}</DialogTitle>
        <DialogDescription className="sr-only">搜索页面并选择一项跳转。</DialogDescription>
        <Command label={title}>
          <div className="flex items-center gap-3 border-b border-border px-4">
            <Search className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
            <Command.Input
              autoFocus
              placeholder="搜索页面…"
              className="h-control-lg min-w-0 flex-1 bg-transparent px-1 text-sm outline-none placeholder:text-muted-foreground focus-visible:outline-none"
            />
            <DialogClose asChild>
              <Button size="icon" variant="ghost" aria-label="关闭命令菜单"><X aria-hidden="true" /></Button>
            </DialogClose>
          </div>
          <Command.List className="max-h-[min(40dvh,18rem)] overflow-auto p-1.5">
            <Command.Empty className="px-3 py-5 text-center text-sm text-muted-foreground">没有匹配的页面。</Command.Empty>
            {items.map(({ label, keywords, onSelect }) => (
              <Command.Item
                key={label}
                value={label}
                keywords={keywords}
                className="cursor-pointer rounded-sm px-3 py-2 text-sm aria-selected:bg-accent aria-selected:text-accent-foreground"
                onSelect={() => {
                  onOpenChange(false);
                  onSelect();
                }}
              >
                {label}
              </Command.Item>
            ))}
          </Command.List>
        </Command>
      </DialogContent>
    </Dialog>
  );
}
