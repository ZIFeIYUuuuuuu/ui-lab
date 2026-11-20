"use client";

import { useState, type ReactNode } from "react";
import { Badge } from "@ui-lab/ui/badge";
import { Button } from "@ui-lab/ui/button";
import { Card, CardContent, CardDescription, CardHeader } from "@ui-lab/ui/card";
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@ui-lab/ui/dialog";
import { DropdownMenu, DropdownMenuContent, DropdownMenuRadioGroup, DropdownMenuRadioItem, DropdownMenuTrigger } from "@ui-lab/ui/dropdown-menu";
import { Input } from "@ui-lab/ui/input";
import { Popover, PopoverContent, PopoverTrigger } from "@ui-lab/ui/popover";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@ui-lab/ui/select";
import { Separator } from "@ui-lab/ui/separator";
import { Switch } from "@ui-lab/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@ui-lab/ui/tabs";
import { Tooltip, TooltipContent, TooltipTrigger } from "@ui-lab/ui/tooltip";

function PreviewCard({ title, description, children }: { title: string; description: string; children: ReactNode }) {
  return (
    <Card className="gap-4 py-4">
      <CardHeader className="gap-1 px-4">
        <h2 className="font-semibold">{title}</h2>
        <CardDescription>{description}</CardDescription>
      </CardHeader>
      <CardContent className="px-4">{children}</CardContent>
    </Card>
  );
}

export function ComponentPreview() {
  const [variant, setVariant] = useState("Primary");
  const [density, setDensity] = useState("Comfortable");
  const [notifications, setNotifications] = useState(false);

  return (
    <div className="preview-grid">
      <PreviewCard title="Button & Badge" description="Actions, visual hierarchy, and status labels.">
        <div className="flex flex-wrap items-center gap-2">
          <Button onClick={() => setVariant("Primary")}>Primary</Button>
          <Button variant="secondary" onClick={() => setVariant("Secondary")}>Secondary</Button>
          <Button variant="outline" onClick={() => setVariant("Outline")}>Outline</Button>
          <Button variant="ghost" disabled>Disabled</Button>
        </div>
        <Separator className="my-3" />
        <div role="status"><Badge variant="outline">Selected · {variant}</Badge></div>
      </PreviewCard>

      <PreviewCard title="Input" description="Normal, invalid, and disabled field states.">
        <div className="grid gap-3">
          <label className="grid gap-1.5 text-sm">Project name<Input placeholder="Enter a name" /></label>
          <label className="grid gap-1.5 text-sm">Project slug
            <Input aria-invalid="true" aria-describedby="slug-error" value="My Site!" readOnly />
            <span id="slug-error" className="text-sm text-muted-foreground">Use lowercase letters and hyphens.</span>
          </label>
          <label className="grid gap-1.5 text-sm">Project ID<Input value="Assigned on creation" disabled /></label>
        </div>
      </PreviewCard>

      <PreviewCard title="Select & Switch" description="Choose an option and toggle a setting.">
        <div className="grid gap-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <label htmlFor="sampling">Preview density</label>
            <Select defaultValue="comfortable">
              <SelectTrigger id="sampling"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="comfortable">Comfortable</SelectItem>
                <SelectItem value="compact">Compact</SelectItem>
                <SelectItem value="dense" disabled>Dense</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <Separator />
          <div className="flex flex-wrap items-center justify-between gap-2">
            <label htmlFor="preview-notifications">Preview notifications</label>
            <Switch id="preview-notifications" checked={notifications} onCheckedChange={setNotifications} />
          </div>
        </div>
      </PreviewCard>

      <PreviewCard title="Tabs" description="Switch between related views with the arrow keys.">
        <Tabs defaultValue="overview">
          <TabsList aria-label="Preview views">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="tokens">Tokens</TabsTrigger>
            <TabsTrigger value="history" disabled>History</TabsTrigger>
          </TabsList>
          <TabsContent value="overview" className="p-1 text-sm text-muted-foreground">A shared foundation for the workspace.</TabsContent>
          <TabsContent value="tokens" className="p-1 text-sm text-muted-foreground">Color, spacing, and motion follow the active theme.</TabsContent>
        </Tabs>
      </PreviewCard>

      <PreviewCard title="Dialog & Dropdown" description="Manage focus and close either surface with Escape.">
        <div className="flex flex-wrap gap-2">
          <Dialog>
            <DialogTrigger asChild><Button>Open dialog</Button></DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Preview dialog</DialogTitle>
                <DialogDescription>Keyboard focus remains inside the dialog until you close it.</DialogDescription>
              </DialogHeader>
              <DialogFooter><DialogClose asChild><Button>Done</Button></DialogClose></DialogFooter>
            </DialogContent>
          </Dialog>
          <DropdownMenu>
            <DropdownMenuTrigger asChild><Button variant="outline">Density · {density}</Button></DropdownMenuTrigger>
            <DropdownMenuContent align="start" aria-label="Density">
              <DropdownMenuRadioGroup value={density} onValueChange={setDensity}>
                <DropdownMenuRadioItem value="Comfortable">Comfortable</DropdownMenuRadioItem>
                <DropdownMenuRadioItem value="Compact">Compact</DropdownMenuRadioItem>
              </DropdownMenuRadioGroup>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </PreviewCard>

      <PreviewCard title="Tooltip & Popover" description="Reveal brief help or a larger block of context.">
        <Popover>
          <Tooltip>
            <TooltipTrigger asChild>
              <PopoverTrigger asChild><Button variant="outline">Preview help</Button></PopoverTrigger>
            </TooltipTrigger>
            <TooltipContent>Open contextual help</TooltipContent>
          </Tooltip>
          <PopoverContent className="max-w-[calc(100vw-2rem)]">Popovers can hold short contextual content.</PopoverContent>
        </Popover>
      </PreviewCard>
    </div>
  );
}
