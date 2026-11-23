"use client";

import { Button } from "@ui-lab/ui/button";

export default function LibrariesError({ reset }: { reset: () => void }) {
  return (
    <section role="alert" className="space-y-3 rounded-xl border border-border bg-card p-5">
      <h2 className="text-lg font-semibold">组件库索引加载失败</h2>
      <Button variant="outline" onClick={reset}>重试</Button>
    </section>
  );
}
