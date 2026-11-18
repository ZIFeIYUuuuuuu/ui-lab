"use client";
import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Clock, ArrowLeft, Image } from "@/components/moyag/icons";
import { useAuth } from "@/store/auth";
import { useWorkspaceRead } from "@/hooks/use-workspace-read";

interface HistoryItem {
  id: string;
  projectName: string;
  modelUsed: string;
  generationSeconds: number | null;
  mainImageUrl: string | null;
  createdAt: string;
}

type HistoryData = { items: HistoryItem[]; total: number };
function isHistoryData(value: unknown): value is HistoryData {
  const data = value as HistoryData | null;
  return !!data && Array.isArray(data.items) && typeof data.total === "number";
}

export function HistoryView() {
  const [page, setPage] = useState(1);
  const pageSize = 20;
  // 身份纪元:登录/登出后按身份重拉,历史随可见域刷新(与 projects/brands 同款约定)
  const identityId = useAuth((s) => s.user?.id);

  const { data, loading, error, retry } = useWorkspaceRead(`/api/history?page=${page}&pageSize=${pageSize}`, identityId, isHistoryData);
  const items = data?.items ?? [];
  const total = data?.total ?? 0;

  const totalPages = Math.ceil(total / pageSize);

  return (
    <div className="flex-1 overflow-auto p-6 max-w-4xl mx-auto w-full">
      <div className="flex items-center gap-3 mb-6">
        <Clock className="w-6 h-6" />
        <h1 className="text-2xl font-bold">生成历史</h1>
        {data && <span className="text-muted-foreground text-sm">共 {total} 条</span>}
      </div>

      {loading ? (
        <div className="flex items-center justify-center p-12">
          <div className="animate-spin w-8 h-8 border-2 border-primary border-t-transparent rounded-full" />
        </div>
      ) : error ? (
        <Card><CardContent className="p-12 text-center" role="alert">
          <p className="mb-4">生成历史加载失败，请检查网络后重试。</p>
          <Button variant="outline" onClick={retry}>重新加载</Button>
        </CardContent></Card>
      ) : items.length === 0 ? (
        <Card>
          <CardContent className="p-12 text-center text-muted-foreground">
            暂无生成历史
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {items.map((item) => (
            <Card key={item.id} className="hover:bg-muted/30 transition-colors">
              <CardContent className="flex items-center gap-4 p-4">
                <div className="w-16 h-16 rounded-lg bg-muted flex items-center justify-center overflow-hidden shrink-0">
                  {item.mainImageUrl ? (
                    <img src={item.mainImageUrl} alt="" className="w-full h-full object-cover" />
                  ) : (
                    <Image className="w-6 h-6 text-muted-foreground" />
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-medium truncate">{item.projectName}</p>
                  <p className="text-sm text-muted-foreground">
                    模型: {item.modelUsed}
                    {item.generationSeconds ? ` · ${item.generationSeconds}s` : ""}
                  </p>
                </div>
                <div className="text-right text-xs text-muted-foreground shrink-0">
                  {new Date(item.createdAt).toLocaleDateString("zh-CN")}
                  <br />
                  {new Date(item.createdAt).toLocaleTimeString("zh-CN", { hour: "2-digit", minute: "2-digit" })}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-2 mt-6">
          <Button
            variant="outline"
            size="sm"
            disabled={page <= 1}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
          >
            <ArrowLeft className="w-4 h-4" />
          </Button>
          <span className="text-sm text-muted-foreground">
            {page} / {totalPages}
          </span>
          <Button
            variant="outline"
            size="sm"
            disabled={page >= totalPages}
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
          >
            <ArrowLeft className="w-4 h-4 rotate-180" />
          </Button>
        </div>
      )}
    </div>
  );
}
