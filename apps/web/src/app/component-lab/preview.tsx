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
  const [variant, setVariant] = useState("主要");
  const [density, setDensity] = useState("宽松");
  const [notifications, setNotifications] = useState(false);

  return (
    <div className="preview-grid">
      <PreviewCard title="按钮与徽标" description="预览按钮层级和状态徽标。">
        <div className="flex flex-wrap items-center gap-2">
          <Button onClick={() => setVariant("主要")}>主要</Button>
          <Button variant="secondary" onClick={() => setVariant("次要")}>次要</Button>
          <Button variant="outline" onClick={() => setVariant("描边")}>描边</Button>
          <Button variant="ghost" disabled>已禁用</Button>
        </div>
        <Separator className="my-3" />
        <div role="status"><Badge variant="outline">已选 · {variant}</Badge></div>
      </PreviewCard>

      <PreviewCard title="输入框" description="预览常规、无效和禁用状态。">
        <div className="grid gap-3">
          <label className="grid gap-1.5 text-sm">项目名称<Input placeholder="请输入名称" /></label>
          <label className="grid gap-1.5 text-sm">项目标识
            <Input aria-invalid="true" aria-describedby="slug-error" value="My Site!" readOnly />
            <span id="slug-error" className="text-sm text-muted-foreground">请使用小写字母和连字符。</span>
          </label>
          <label className="grid gap-1.5 text-sm">项目 ID<Input value="创建时自动分配" disabled /></label>
        </div>
      </PreviewCard>

      <PreviewCard title="选择器与开关" description="选择选项或切换设置。">
        <div className="grid gap-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <label htmlFor="sampling">预览密度</label>
            <Select defaultValue="comfortable">
              <SelectTrigger id="sampling"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="comfortable">宽松</SelectItem>
                <SelectItem value="compact">紧凑</SelectItem>
                <SelectItem value="dense" disabled>密集</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <Separator />
          <div className="flex flex-wrap items-center justify-between gap-2">
            <label htmlFor="preview-notifications">预览通知</label>
            <Switch id="preview-notifications" checked={notifications} onCheckedChange={setNotifications} />
          </div>
        </div>
      </PreviewCard>

      <PreviewCard title="标签页" description="用方向键切换标签页。">
        <Tabs defaultValue="overview">
          <TabsList aria-label="预览标签页">
            <TabsTrigger value="overview">概览</TabsTrigger>
            <TabsTrigger value="tokens">设计令牌</TabsTrigger>
            <TabsTrigger value="history" disabled>历史记录</TabsTrigger>
          </TabsList>
          <TabsContent value="overview" className="p-1 text-sm text-muted-foreground">工作台共用的设计基础。</TabsContent>
          <TabsContent value="tokens" className="p-1 text-sm text-muted-foreground">颜色、间距和动效遵循当前主题。</TabsContent>
        </Tabs>
      </PreviewCard>

      <PreviewCard title="对话框与下拉菜单" description="预览焦点管理，按 Esc 关闭。">
        <div className="flex flex-wrap gap-2">
          <Dialog>
            <DialogTrigger asChild><Button>打开对话框</Button></DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>预览对话框</DialogTitle>
                <DialogDescription>关闭对话框前，键盘焦点会保留在对话框内。</DialogDescription>
              </DialogHeader>
              <DialogFooter><DialogClose asChild><Button>完成</Button></DialogClose></DialogFooter>
            </DialogContent>
          </Dialog>
          <DropdownMenu>
            <DropdownMenuTrigger asChild><Button variant="outline">密度 · {density}</Button></DropdownMenuTrigger>
            <DropdownMenuContent align="start" aria-label="密度">
              <DropdownMenuRadioGroup value={density} onValueChange={setDensity}>
                <DropdownMenuRadioItem value="宽松">宽松</DropdownMenuRadioItem>
                <DropdownMenuRadioItem value="紧凑">紧凑</DropdownMenuRadioItem>
              </DropdownMenuRadioGroup>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </PreviewCard>

      <PreviewCard title="提示与浮层" description="查看简短提示或打开帮助浮层。">
        <Popover>
          <Tooltip>
            <TooltipTrigger asChild>
              <PopoverTrigger asChild><Button variant="outline">预览帮助</Button></PopoverTrigger>
            </TooltipTrigger>
            <TooltipContent>打开相关帮助</TooltipContent>
          </Tooltip>
          <PopoverContent className="max-w-[calc(100vw-2rem)]">浮层可以展示与当前操作相关的简短说明。</PopoverContent>
        </Popover>
      </PreviewCard>
    </div>
  );
}
