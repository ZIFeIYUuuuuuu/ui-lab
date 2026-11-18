"use client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { BarChart3, Image, CheckCircle, TrendingUp } from "@/components/moyag/icons";
import { useAuth } from "@/store/auth";
import { Button } from "@/components/ui/button";
import { useWorkspaceRead } from "@/hooks/use-workspace-read";

interface DashboardData {
  totalProjects: number;
  totalGenerations: number;
  generationsToday: number;
  successRate: number;
  dailyTrend: { label: string; value: number }[];
  greeting: string;
  userName: string;
  recentActivity: { id: string; projectName: string; status: string; createdAt: string }[];
}

function isDashboardData(value: unknown): value is DashboardData {
  const data = value as DashboardData | null;
  return !!data && Array.isArray(data.dailyTrend) && Array.isArray(data.recentActivity);
}

export function DashboardView() {
  // 身份纪元:登录/登出后重拉,近期活动随可见域刷新
  const identityId = useAuth((s) => s.user?.id);

  const { data, loading, error, retry } = useWorkspaceRead("/api/dashboard", identityId, isDashboardData);

  if (loading) {
    return (
      <div className="flex-1 flex items-center justify-center p-8">
        <div className="animate-spin w-8 h-8 border-2 border-primary border-t-transparent rounded-full" />
      </div>
    );
  }

  if (error || !data) return <div className="flex-1 flex flex-col items-center justify-center gap-4 p-8" role="alert">
    <h1 className="text-xl font-semibold">概览加载失败</h1>
    <p className="text-muted-foreground">请检查网络后重试。</p>
    <Button variant="outline" onClick={retry}>重新加载</Button>
  </div>;

  return (
    <div className="flex-1 overflow-auto p-6 max-w-6xl mx-auto w-full">
      <h1 className="text-2xl font-bold mb-2">
        {data.greeting}, {data.userName}
      </h1>
      <p className="text-muted-foreground mb-6">今日数据概览</p>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <Card>
          <CardHeader className="pb-2"><CardTitle className="text-sm text-muted-foreground">总项目</CardTitle></CardHeader>
          <CardContent className="flex items-center gap-2 text-2xl font-bold"><BarChart3 className="w-5 h-5 text-primary" />{data.totalProjects}</CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2"><CardTitle className="text-sm text-muted-foreground">总生成</CardTitle></CardHeader>
          <CardContent className="flex items-center gap-2 text-2xl font-bold"><Image className="w-5 h-5 text-primary" />{data.totalGenerations}</CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2"><CardTitle className="text-sm text-muted-foreground">今日生成</CardTitle></CardHeader>
          <CardContent className="flex items-center gap-2 text-2xl font-bold"><TrendingUp className="w-5 h-5 text-primary" />{data.generationsToday}</CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2"><CardTitle className="text-sm text-muted-foreground">成功率</CardTitle></CardHeader>
          <CardContent className="flex items-center gap-2 text-2xl font-bold"><CheckCircle className="w-5 h-5 text-green-500" />{data.successRate}%</CardContent>
        </Card>
      </div>

      {/* Daily trend chart */}
      <Card className="mb-6">
        <CardHeader><CardTitle>近 14 天生成趋势</CardTitle></CardHeader>
        <CardContent>
          <div className="flex items-end gap-1 h-32">
            {data.dailyTrend.map((d) => {
              const maxVal = Math.max(...data.dailyTrend.map((x) => x.value), 1);
              const h = Math.max(4, (d.value / maxVal) * 100);
              return (
                <div key={d.label} className="flex-1 flex flex-col items-center gap-1" title={`${d.label}: ${d.value}`}>
                  <span className="text-xs text-muted-foreground">{d.value}</span>
                  <div className="w-full bg-primary/60 rounded-t" style={{ height: `${h}%` }} />
                  <span className="text-[10px] text-muted-foreground">{d.label}</span>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Recent activity */}
      <Card>
        <CardHeader><CardTitle>最近活动</CardTitle></CardHeader>
        <CardContent>
          {data.recentActivity.length === 0 ? (
            <p className="text-muted-foreground text-sm">暂无活动</p>
          ) : (
            <div className="space-y-2">
              {data.recentActivity.map((a) => (
                <div key={a.id} className="flex items-center justify-between text-sm">
                  <span>{a.projectName}</span>
                  <span className="text-muted-foreground">
                    {a.status === "completed" ? "已完成" : "处理中"} · {new Date(a.createdAt).toLocaleDateString("zh-CN")}
                  </span>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
