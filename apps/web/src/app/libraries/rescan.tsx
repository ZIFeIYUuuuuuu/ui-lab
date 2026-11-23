"use client";

import { useState } from "react";
import { Button } from "@ui-lab/ui/button";

export function Rescan({ source }: { source: string }) {
  const [running, setRunning] = useState(false);
  const [message, setMessage] = useState("");
  async function scan() {
    setRunning(true);
    setMessage("正在核对固定上游版本…");
    try {
      const response = await fetch(`/api/source-coverage/rescan?source=${encodeURIComponent(source)}`, { method: "POST" });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error);
      setMessage(`本次发现 ${data.discovered} 项，核验 ${data.verified} 项，待核实 ${data.pending} 项。复扫结果仅供比对。`);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "复扫暂不可用。");
    } finally { setRunning(false); }
  }
  return <div className="mt-4 space-y-2">
    <Button size="sm" variant="outline" disabled={running} onClick={() => void scan()}>重新扫描来源</Button>
    {message && <p role="status" className="text-xs text-muted-foreground">{message}</p>}
  </div>;
}
