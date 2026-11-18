"use client";
import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { PenLine, Loader2, Copy, Check } from "@/components/moyag/icons";
import { toast } from "sonner";
import { authFetch, requireLogin } from "@/store/auth";

const COPY_TYPE_OPTIONS = [
  { id: "brand_slogan", label: "品牌slogan", icon: "" },
  { id: "poster_headline", label: "海报标题", icon: "" },
  { id: "ecommerce_selling_point", label: "电商卖点", icon: "" },
  { id: "xiaohongshu_title", label: "小红书标题", icon: "" },
  { id: "douyin_voiceover", label: "抖音口播", icon: "" },
  { id: "promo_copy", label: "促销文案", icon: "" },
];

interface CopyResult {
  headline: string;
  body: string;
  cta: string;
  error?: string;
  compliance: { pass: boolean; score: number; issues: { word: string; type: string }[] };
}

export function CopywritingView() {
  const [productName, setProductName] = useState("");
  const [sellingPoints, setSellingPoints] = useState("");
  const [selectedTypes, setSelectedTypes] = useState<string[]>(["brand_slogan"]);
  const [results, setResults] = useState<Record<string, CopyResult>>({});
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState<string | null>(null);

  const toggleType = (id: string) => {
    setSelectedTypes((prev) =>
      prev.includes(id) ? prev.filter((t) => t !== id) : [...prev, id]
    );
  };

  const generate = async () => {
    if (!productName.trim()) return;
    // 页面本身没有登录门(AuthGuard 全树零调用),而该接口 2026-08-06 起要 requireAuth。
    // 不先弹登录的话,匿名用户点了只会吃一个红 toast、无处可去 —— 对齐全站
    // requireLogin(理由, 重试) 的既有做法:登录成功后自动把这次生成重放一遍。
    if (!requireLogin("登录后即可生成文案", () => void generate())) return;
    setLoading(true);
    try {
      // 必须走 authFetch:该路由 2026-08-06 起加了 requireAuth,裸 fetch 不带 token 会必 401
      const res = await authFetch("/api/copywriting", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          brief: {
            product_name: productName,
            selling_points: sellingPoints.split(/[,，\n]/).filter(Boolean),
          },
          copyTypes: selectedTypes,
        }),
      });
      const data = await res.json();
      if (!res.ok || (data && data.error)) {
        toast.error((data && data.error) || "文案生成失败,请稍后重试");
        return;
      }
      setResults(data);
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = async (text: string, key: string) => {
    await navigator.clipboard.writeText(text);
    setCopied(key);
    setTimeout(() => setCopied(null), 2000);
  };

  return (
    <div className="flex-1 overflow-auto p-6 max-w-4xl mx-auto w-full">
      <div className="flex items-center gap-3 mb-6">
        <PenLine className="w-6 h-6" />
        <h1 className="text-2xl font-bold">文案生成</h1>
      </div>

      {/* Input area */}
      <Card className="mb-6">
        <CardHeader><CardTitle>产品信息</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <div>
            <label className="text-sm font-medium mb-1 block">产品名称 *</label>
            <input
              className="w-full border rounded-lg px-3 py-2 text-sm bg-background"
              placeholder="例如：无线降噪蓝牙耳机"
              value={productName}
              onChange={(e) => setProductName(e.target.value)}
            />
          </div>
          <div>
            <label className="text-sm font-medium mb-1 block">核心卖点 (逗号分隔)</label>
            <Textarea
              className="w-full"
              placeholder="例如：主动降噪，40小时续航，舒适佩戴"
              value={sellingPoints}
              onChange={(e) => setSellingPoints(e.target.value)}
              rows={2}
            />
          </div>

          <div>
            <label className="text-sm font-medium mb-2 block">文案类型</label>
            <div className="flex flex-wrap gap-2">
              {COPY_TYPE_OPTIONS.map((t) => (
                <Badge
                  key={t.id}
                  variant={selectedTypes.includes(t.id) ? "default" : "outline"}
                  className="cursor-pointer"
                  onClick={() => toggleType(t.id)}
                >
                  {t.label}
                </Badge>
              ))}
            </div>
          </div>

          <Button onClick={generate} disabled={loading || !productName.trim()} className="w-full">
            {loading ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
            生成文案
          </Button>
        </CardContent>
      </Card>

      {/* Results */}
      {Object.entries(results).map(([type, result]) => (
        <Card key={type} className="mb-4">
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <CardTitle className="text-base">
                {COPY_TYPE_OPTIONS.find((t) => t.id === type)?.label || type}
              </CardTitle>
              {result.compliance && (
                <Badge variant={result.compliance.pass ? "default" : "destructive"}>
                  合规分: {result.compliance.score}
                </Badge>
              )}
            </div>
          </CardHeader>
          <CardContent className="space-y-3">
            {result.headline ? (
              <>
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="text-xs text-muted-foreground">标题</span>
                    <p className="font-medium">{result.headline}</p>
                  </div>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="shrink-0"
                    onClick={() => copyToClipboard(result.headline, `${type}-headline`)}
                  >
                    {copied === `${type}-headline` ? <Check className="w-4 h-4 text-green-500" /> : <Copy className="w-4 h-4" />}
                  </Button>
                </div>
                {result.body && (
                  <div>
                    <span className="text-xs text-muted-foreground">正文</span>
                    <p className="text-sm text-muted-foreground">{result.body}</p>
                  </div>
                )}
                {result.cta && (
                  <div>
                    <span className="text-xs text-muted-foreground">行动号召</span>
                    <p className="text-sm font-medium text-primary">{result.cta}</p>
                  </div>
                )}
              </>
            ) : (
              <p role="alert" className="text-sm text-muted-foreground">{result.error || "生成失败，请重试"}</p>
            )}
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
