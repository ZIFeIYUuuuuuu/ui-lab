"use client";
import { useEffect, useRef, useState } from "react";
import {
  Plus, Palette, Type as TypeIcon, Image as ImageIcon, ShieldCheck, BookOpen, Box,
  Trash2, Pencil, Sparkles, X, Upload, Download, Loader2, Star,
} from "@/components/moyag/icons";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter,
} from "@/components/ui/dialog";
import { useMoyag } from "@/store/moyag";
import { createBlankProject } from "@/components/moyag/blank-project";
import { authFetch, useAuth } from "@/store/auth";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { isEnterKey } from "@/lib/ime-composition";
import { BrandExtractDialog } from "./BrandExtractDialog";

interface Brand {
  id: string;
  name: string;
  logo: string | null;
  colorPalette: string;
  fontStyle: string | null;
  keywords: string;
  forbiddenStyles: string;
  targetAudience: string | null;
  sellingPoints: string;
  productImages: string;
  tagline: string | null;
  brandStory: string | null;
  toneOfVoice: string | null;
  designGuide: string | null;
  viManualUrl: string | null;
  viManualName: string | null;
  memorySummary: string | null;
  /** 默认品牌:项目没显式绑定时,AI 出图/写文案用它。同一范围内只会有一个。 */
  isCanonical?: boolean;
  _count?: { projects: number };
}

const EMPTY = {
  name: "", colorPalette: ["#FF6B9D", "#1F2937", "#F3F4F6"], fontStyle: "",
  keywords: [] as string[], forbiddenStyles: [] as string[], targetAudience: "",
  sellingPoints: [] as string[], memorySummary: "",
};

export function BrandsView() {
  const go = useMoyag((s) => s.go);
  // 身份纪元:登录/登出后品牌列表跟身份重拉(与 projects.tsx 同款,防旧身份视图残留)
  const identityId = useAuth((s) => s.user?.id);
  // 「用此品牌新建项目」=直建空项目进画布(brief 表单页已删,2026-07-19),画布品牌面板可取用品牌
  const [creatingProject, setCreatingProject] = useState(false);
  const [brands, setBrands] = useState<Brand[]>([]);
  const [open, setOpen] = useState(false);
  const [selected, setSelected] = useState<Brand | null>(null);
  const [editing, setEditing] = useState<Brand | null>(null);
  const [form, setForm] = useState({ ...EMPTY });
  const [kwInput, setKwInput] = useState("");
  // 品牌套件资产:上传中标记 / 设计指南编辑目标 / 图像管理目标
  const [busy, setBusy] = useState<string | null>(null);
  const [guideEdit, setGuideEdit] = useState<Brand | null>(null);
  // 图像管理只存 brandId,弹窗数据从 live 的 brands 派生:连续上传/删除都读最新 productImages,
  // 不会因持旧快照而丢图(load 刷新 brands,派生的 imgBrand 随之更新)
  const [imgManageId, setImgManageId] = useState<string | null>(null);
  const logoInputRef = useRef<HTMLInputElement>(null);
  const viInputRef = useRef<HTMLInputElement>(null);
  const extractInputRef = useRef<HTMLInputElement>(null);
  const [extractFile, setExtractFile] = useState<File | null>(null);
  const importDocRef = useRef<HTMLInputElement | null>(null);
  const [importing, setImporting] = useState(false);

  /** 列表级入口:传文档直接建品牌并解析。此前「从 PDF 智能填充」藏在品牌详情页里 ——
   *  得先手建一个空品牌、点进去、再找到那个按钮;新用户根本走不到。
   *  这里一步到位:按文件名建品牌 → 打开既有解析弹窗(分阶段任务那一套原样复用),
   *  名字不满意在解析完成后点「编辑」改 —— 比先弹一个"起名"对话框少打断一次。 */
  const importFromDoc = async (f: File) => {
    setImporting(true);
    try {
      const stem = f.name.replace(/\.[^.]+$/, "").trim().slice(0, 60) || "新品牌";
      const res = await authFetch("/api/brands", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: stem }),
      });
      const d = (await res.json().catch(() => ({}))) as { brand?: Brand; error?: string };
      if (!res.ok || !d.brand) throw new Error(d.error || "创建品牌失败");
      await load();
      setSelected(d.brand);
      setExtractFile(f); // 打开解析弹窗(brand=selected)
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "创建品牌失败");
    } finally {
      setImporting(false);
    }
  };

  const load = async () => {
    try {
      // authFetch 带身份:登录后可见本人+本租户+池品牌(匿名只见池,演示不变)
      const res = await authFetch("/api/brands");
      if (!res.ok) return;
      const d = await res.json();
      const list: Brand[] = d.brands || [];
      setBrands(list);
      // 未选中时自动选第一个品牌(内置套件已移除,直接进真实品牌详情);已选中则对齐到刷新后的数据
      setSelected((cur) => (cur ? list.find((b) => b.id === cur.id) || cur : list[0] ?? null));
    } catch {
      // 接口异常时静默降级，页面展示空列表
    }
  };
  useEffect(() => {
    // load() 内部异步 setState，符合 effect 用法
    // eslint-disable-next-line react-hooks/set-state-in-effect
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [identityId]);

  const openNew = () => { setEditing(null); setForm({ ...EMPTY }); setOpen(true); };
  const openEdit = (b: Brand) => {
    setEditing(b);
    setForm({
      name: b.name,
      colorPalette: JSON.parse(b.colorPalette || "[]"),
      fontStyle: b.fontStyle || "",
      keywords: JSON.parse(b.keywords || "[]"),
      forbiddenStyles: JSON.parse(b.forbiddenStyles || "[]"),
      targetAudience: b.targetAudience || "",
      sellingPoints: JSON.parse(b.sellingPoints || "[]"),
      memorySummary: b.memorySummary || "",
    });
    setOpen(true);
  };

  const selectBrand = (b: Brand) => {
    setSelected(b);
  };

  const save = async () => {
    if (!form.name.trim()) { toast.error("请输入品牌名"); return; }
    const payload = { ...form };
    // 补 res.ok 判断:此前无论成败都弹「已更新/已创建」——会话过期(401)时会假成功 + 被静默登出,
    // 品牌其实没建/没改却提示成功。对齐同文件 del/patchBrand 的错误处理。
    const res = editing
      ? await authFetch(`/api/brands/${editing.id}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) })
      : await authFetch("/api/brands", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
    if (!res.ok) {
      const d = await res.json().catch(() => ({} as { error?: string }));
      toast.error(d.error || "保存失败");
      return;
    }
    toast.success(editing ? "品牌已更新" : "品牌已创建，已加入品牌记忆");
    setOpen(false);
    await load();
  };

  const del = async (b: Brand) => {
    if (!confirm(`删除品牌「${b.name}」？此操作不可撤销`)) return;
    // 删除也要判 res.ok:此前不判,删除失败也照弹「已删除」(假成功)。对齐 projects/save 的错误处理。
    const res = await authFetch(`/api/brands/${b.id}`, { method: "DELETE" });
    if (!res.ok) {
      const d = await res.json().catch(() => ({} as { error?: string }));
      toast.error(d.error || "删除失败");
      return;
    }
    toast.success("已删除");
    // 删除成功后直接摘除本地项 → 列表即时补位;不再单纯依赖 load() 重拉(重拉遇 !res.ok 会静默
    // 返回、留残影)。删除按钮在详情栏,删的必是当前选中项,故把选中对齐到剩余首个品牌(空则清空)。
    const next = brands.filter((x) => x.id !== b.id);
    setBrands(next);
    setSelected((cur) => (cur?.id === b.id ? next[0] ?? null : cur));
  };

  // 设为/取消默认品牌。排他由服务端在一个事务里做(同范围只留一个默认),前端不本地
  // 猜测其余行的新状态,一律重拉——否则列表里会同时出现两个亮着的星标。
  const setDefaultBrand = async (b: Brand) => {
    const next = !b.isCanonical;
    setBusy(`canonical:${b.id}`);
    try {
      const res = await authFetch(`/api/brands/${b.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isCanonical: next }),
      });
      if (!res.ok) {
        const d = await res.json().catch(() => ({} as { error?: string }));
        toast.error(d.error || "设置默认品牌失败");
        return;
      }
      toast.success(next ? `「${b.name}」已设为默认品牌` : "已取消默认品牌");
      await load();
    } finally {
      setBusy(null);
    }
  };

  // 品牌套件资产落库:PATCH 单/多字段 → 重拉(load 内会把 selected 对齐到新数据)
  const patchBrand = async (id: string, fields: Record<string, unknown>): Promise<boolean> => {
    try {
      const res = await authFetch(`/api/brands/${id}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify(fields) });
      const d = await res.json();
      if (!res.ok) throw new Error(d.error || "保存失败");
      await load();
      return true;
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "保存失败");
      return false;
    }
  };

  // 资产文件上传:先 /api/upload 拿 url,再按 kind PATCH 到品牌对应字段
  const uploadAsset = async (brand: Brand, kind: "logo" | "vi" | "image", file: File) => {
    const tag = `${kind}:${brand.id}`;
    setBusy(tag);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/upload", { method: "POST", body: fd });
      const d = await res.json();
      if (!res.ok || d.error) throw new Error(d.error || "上传失败");
      if (kind === "logo") await patchBrand(brand.id, { logo: d.url });
      else if (kind === "vi") await patchBrand(brand.id, { viManualUrl: d.url, viManualName: file.name });
      else {
        const imgs: string[] = JSON.parse(brand.productImages || "[]");
        await patchBrand(brand.id, { productImages: [...imgs, d.url] });
      }
      toast.success("已保存到品牌套件");
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "上传失败");
    } finally {
      setBusy(null);
    }
  };

  return (
    // min-h-0:资料库父容器是 overflow-hidden 的 flex-col,不加 min-h-0 则本行溢出被裁、右栏内层
    // overflow-y-auto 拿不到受限高度→产品目录等长内容滚不动(2026-07-18 修)
    <div className="flex-1 flex min-h-0 animate-fade-in">
      {/* 左：品牌列表 */}
      <aside className="w-56 md:w-64 border-r border-border bg-card/30 shrink-0 flex flex-col">
        <div className="p-3 border-b border-border flex items-center justify-between">
          <span className="text-sm font-semibold flex items-center gap-1.5">品牌库</span>
          <Badge variant="secondary" className="text-[10px]">{brands.length}</Badge>
        </div>
        <div className="space-y-1.5 p-2">
          <Button onClick={openNew} size="sm" variant="flat" className="w-full gap-1.5">
            <Plus className="size-4" /> 新建品牌
          </Button>
          <input
            ref={importDocRef}
            type="file"
            accept=".pdf,.ppt,.pptx,.doc,.docx"
            className="hidden"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) void importFromDoc(f);
              e.target.value = "";
            }}
          />
          <Button
            onClick={() => importDocRef.current?.click()}
            disabled={importing}
            size="sm"
            variant="flat"
            className="w-full gap-1.5"
            title="传品牌手册或产品目录(PDF / Word / PPT),自动建品牌并解析;若同时是产品目录,产品也会一并进产品库"
          >
            {importing ? "创建中…" : "传文档建品牌"}
          </Button>
        </div>
        <div className="flex-1 overflow-y-auto moyag-scroll px-2 pb-2 space-y-1">
          {brands.length === 0 ? (
            <div className="text-xs text-muted-foreground text-center py-8">暂无品牌，点击新建</div>
          ) : brands.map((b) => (
            <button
              key={b.id}
              onClick={() => selectBrand(b)}
              className={cn("w-full text-left p-2 rounded-lg flex items-center gap-2 hover:bg-accent/50", selected?.id === b.id ? "bg-accent" : "")}
            >
              <div className="size-8 rounded-lg flex items-center justify-center text-white text-xs font-bold shrink-0" style={{ background: JSON.parse(b.colorPalette || '["#FF6B9D"]')[0] }}>
                {b.name.slice(0, 1)}
              </div>
              <div className="min-w-0 flex-1">
                <div className="text-sm font-medium truncate">{b.name}</div>
                <div className="text-[10px] text-muted-foreground">{b._count?.projects || 0} 个项目</div>
              </div>
            </button>
          ))}
        </div>
      </aside>

      {/* 右：品牌详情 */}
      <div className="flex-1 overflow-y-auto moyag-scroll p-4 md:p-8">
        {selected ? (
          <>
            <div className="flex items-center justify-between mb-6">
              <div>
                <h1 className="text-2xl font-bold">{selected.name}</h1>
                <p className="text-sm text-muted-foreground mt-1">品牌记忆 · 后续项目自动复用</p>
              </div>
              <div className="flex gap-2">
                <Button
                  variant="flat"
                  size="sm"
                  className="gap-1.5"
                  disabled={busy === `canonical:${selected.id}`}
                  onClick={() => void setDefaultBrand(selected)}
                  title={
                    selected.isCanonical
                      ? "项目没有单独绑定品牌时,AI 默认用这一个。点击取消。"
                      : "设为默认后,项目没单独绑定品牌时 AI 就用它"
                  }
                >
                  <Star className={cn("size-4", selected.isCanonical && "fill-amber-400 text-amber-500")} />
                  {selected.isCanonical ? "默认品牌" : "设为默认"}
                </Button>
                <Button variant="flat" size="sm" className="gap-1.5" onClick={() => openEdit(selected)}><Pencil className="size-4" /> 编辑</Button>
                <Button variant="flat" size="sm" className="gap-1.5 text-[#C94E58]" onClick={() => del(selected)}><Trash2 className="size-4" /> 删除</Button>
              </div>
            </div>

            {/* 隐藏文件输入:Logo 收图,VI 手册收文档 */}
            <input ref={logoInputRef} type="file" accept="image/*" className="hidden" onChange={(e) => { const f = e.target.files?.[0]; if (f) void uploadAsset(selected, "logo", f); e.target.value = ""; }} />
            <input ref={viInputRef} type="file" accept=".pdf,.ppt,.pptx,.doc,.docx" className="hidden" onChange={(e) => { const f = e.target.files?.[0]; if (f) void uploadAsset(selected, "vi", f); e.target.value = ""; }} />
            <input ref={extractInputRef} type="file" accept=".pdf,.ppt,.pptx,.doc,.docx" className="hidden" onChange={(e) => { const f = e.target.files?.[0]; if (f) setExtractFile(f); e.target.value = ""; }} />

            <div className="mb-3 flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5">
                <h2 className="text-sm font-semibold">品牌套件</h2>
              </div>
              <Button variant="flat" size="sm" className="gap-1.5" onClick={() => extractInputRef.current?.click()}>
                从 PDF 智能填充
              </Button>
            </div>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3 mb-8">
              {/* Logo */}
              <AssetCard icon={Sparkles} label="Logo" hint="品牌标识" busy={busy === `logo:${selected.id}`} onClick={() => logoInputRef.current?.click()}>
                {selected.logo
                  ? <img src={selected.logo} alt="Logo" className="h-14 w-full rounded-md object-contain bg-muted/30" />
                  : <AssetEmpty text="点击上传 Logo 图片" />}
              </AssetCard>
              {/* 颜色 */}
              <AssetCard icon={Palette} label="颜色" hint="标准色彩系统" onClick={() => openEdit(selected)}>
                {(() => { const cs: string[] = JSON.parse(selected.colorPalette || "[]"); return cs.length
                  ? <div className="flex flex-wrap gap-1.5">{cs.map((c, i) => <div key={i} className="size-7 rounded-md border border-border" style={{ background: c }} title={c} />)}</div>
                  : <AssetEmpty text="点击设置标准色" />; })()}
              </AssetCard>
              {/* 字体 */}
              <AssetCard icon={TypeIcon} label="字体" hint="品牌字体规范" onClick={() => openEdit(selected)}>
                {selected.fontStyle ? <p className="text-sm line-clamp-2">{selected.fontStyle}</p> : <AssetEmpty text="点击设置字体" />}
              </AssetCard>
              {/* 设计指南 */}
              <AssetCard icon={BookOpen} label="设计指南" hint="版式与使用规范" onClick={() => setGuideEdit(selected)}>
                {selected.designGuide ? <p className="text-xs text-muted-foreground line-clamp-3 whitespace-pre-wrap">{selected.designGuide}</p> : <AssetEmpty text="点击编写指南" />}
              </AssetCard>
              {/* 图像 */}
              <AssetCard icon={ImageIcon} label="图像" hint="产品与视觉素材" onClick={() => setImgManageId(selected.id)}>
                {(() => { const imgs: string[] = JSON.parse(selected.productImages || "[]"); return imgs.length
                  ? <div className="flex items-center gap-1.5"><div className="flex -space-x-2">{imgs.slice(0, 4).map((u, i) => <img key={i} src={u} alt="" className="size-9 rounded-md border-2 border-background object-cover" />)}</div><span className="text-xs text-muted-foreground">{imgs.length} 张</span></div>
                  : <AssetEmpty text="点击管理图像" />; })()}
              </AssetCard>
              {/* VI 手册 */}
              <AssetCard icon={ShieldCheck} label="品牌手册" hint="品牌完整规范" busy={busy === `vi:${selected.id}`} onClick={() => viInputRef.current?.click()}>
                {selected.viManualUrl
                  ? <a href={selected.viManualUrl} target="_blank" rel="noreferrer" onClick={(e) => e.stopPropagation()} className="inline-flex items-center gap-1.5 text-sm text-[#E87D70] hover:underline"><Download className="size-3.5" /><span className="truncate">{selected.viManualName || "查看手册"}</span></a>
                  : <AssetEmpty text="点击上传 品牌手册" />}
              </AssetCard>
            </div>

            <KitSection icon={Sparkles} title="品牌记忆" />
            <div className="grid md:grid-cols-2 gap-4">
              <InfoCard title="品牌关键词">
                <div className="flex flex-wrap gap-1.5">
                  {JSON.parse(selected.keywords || "[]").map((k: string, i: number) => (
                    <Badge key={i} variant="secondary">{k}</Badge>
                  ))}
                  {JSON.parse(selected.keywords || "[]").length === 0 && "—"}
                </div>
              </InfoCard>
              <InfoCard title="目标用户">{selected.targetAudience || "—"}</InfoCard>
              <InfoCard title="核心卖点">
                <ul className="text-sm space-y-1">
                  {JSON.parse(selected.sellingPoints || "[]").map((s: string, i: number) => <li key={i}>· {s}</li>)}
                  {JSON.parse(selected.sellingPoints || "[]").length === 0 && "—"}
                </ul>
              </InfoCard>
              <InfoCard title="禁用风格">
                <div className="flex flex-wrap gap-1.5">
                  {JSON.parse(selected.forbiddenStyles || "[]").map((s: string, i: number) => (
                    <Badge key={i} variant="outline" className="text-destructive">{s}</Badge>
                  ))}
                  {JSON.parse(selected.forbiddenStyles || "[]").length === 0 && "—"}
                </div>
              </InfoCard>
              <InfoCard title="品牌记忆摘要" full>{selected.memorySummary || "—"}</InfoCard>
            </div>

            <div className="mt-6 flex gap-2">
              <Button
                onClick={async () => {
                  if (creatingProject) return;
                  setCreatingProject(true);
                  await createBlankProject("canvas", (id) => go("canvas", id));
                  setCreatingProject(false);
                }}
                disabled={creatingProject}
                className="gap-1.5"
              >
                {creatingProject ? <Loader2 className="size-4 animate-spin" /> : <Plus className="size-4" />} 用此品牌新建项目
              </Button>
            </div>
          </>
        ) : (
          <div className="h-full flex flex-col items-center justify-center text-center">
            <h2 className="text-xl font-bold mb-1">开始使用你的品牌套件</h2>
            <p className="text-sm text-muted-foreground mb-6 max-w-md">建立品牌记忆后，后续项目自动复用 Logo、色彩、字体与卖点，保持多资产视觉一致性</p>
            <Button onClick={openNew} variant="flat" className="gap-1.5"><Plus className="size-4" /> 新建品牌</Button>
            <div className="mt-10 border-2 border-dashed border-border rounded-2xl p-6 max-w-md text-xs text-muted-foreground">
              支持上传 PDF / PPT / Word 品牌手册，Agent 将自动提取色彩、字体与关键词写入品牌记忆
            </div>
          </div>
        )}
      </div>

      {/* 新建/编辑弹窗 */}
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="canvas-floating-chrome max-w-lg max-h-[85vh] overflow-y-auto moyag-scroll">
          <DialogHeader>
            <DialogTitle>{editing ? "编辑品牌" : "新建品牌"}</DialogTitle>
            <DialogDescription>品牌记忆将用于保持多项目视觉一致性</DialogDescription>
          </DialogHeader>
          <div className="space-y-3">
            <Field label="品牌名称"><Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="例如：栖岚" /></Field>
            <Field label="标准色彩（回车添加）">
              <div className="flex flex-wrap gap-1.5 items-center p-2 rounded-lg border border-border">
                {form.colorPalette.map((c, i) => (
                  <div key={i} className="flex items-center gap-1">
                    <input type="color" value={c} onChange={(e) => setForm({ ...form, colorPalette: form.colorPalette.map((x, j) => j === i ? e.target.value : x) })} className="size-7 rounded cursor-pointer" />
                    <button onClick={() => setForm({ ...form, colorPalette: form.colorPalette.filter((_, j) => j !== i) })}><X className="size-3" /></button>
                  </div>
                ))}
                <input type="color" onChange={(e) => setForm({ ...form, colorPalette: [...form.colorPalette, e.target.value] })} className="size-7 rounded cursor-pointer" />
              </div>
            </Field>
            <Field label="品牌字体"><Input value={form.fontStyle} onChange={(e) => setForm({ ...form, fontStyle: e.target.value })} placeholder="例如：思源黑体 Heavy + 思源宋体" /></Field>
            <Field label="目标用户"><Input value={form.targetAudience} onChange={(e) => setForm({ ...form, targetAudience: e.target.value })} placeholder="例如：25-35 岁都市女性" /></Field>
            <Field label="品牌关键词（回车添加）">
              <div className="flex flex-wrap gap-1.5 p-2 rounded-lg border border-border min-h-9">
                {form.keywords.map((k, i) => (
                  <Badge key={i} variant="secondary" className="gap-1">{k}<button onClick={() => setForm({ ...form, keywords: form.keywords.filter((_, j) => j !== i) })}><X className="size-3" /></button></Badge>
                ))}
                <input value={kwInput} onChange={(e) => setKwInput(e.target.value)} onKeyDown={(e) => { if (isEnterKey(e) && kwInput.trim()) { setForm({ ...form, keywords: [...form.keywords, kwInput.trim()] }); setKwInput(""); } }} placeholder="回车添加" className="bg-transparent text-sm outline-none flex-1 min-w-20" />
              </div>
            </Field>
            <Field label="核心卖点（每行一条）">
              <Textarea value={form.sellingPoints.join("\n")} onChange={(e) => setForm({ ...form, sellingPoints: e.target.value.split("\n").filter(Boolean) })} className="min-h-16" />
            </Field>
            <Field label="品牌记忆摘要"><Textarea value={form.memorySummary} onChange={(e) => setForm({ ...form, memorySummary: e.target.value })} className="min-h-16" placeholder="Agent 自动沉淀的品牌记忆…" /></Field>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setOpen(false)}>取消</Button>
            <Button onClick={save}>保存</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* 设计指南编辑弹窗 */}
      <GuideEditDialog brand={guideEdit} onClose={() => setGuideEdit(null)} onSave={async (text) => { if (guideEdit) { const ok = await patchBrand(guideEdit.id, { designGuide: text }); if (ok) { toast.success("设计指南已保存"); setGuideEdit(null); } } }} />

      {/* 图像资产管理弹窗:brand 从 live brands 派生(见 imgManageId 注释),连续增删读最新数据 */}
      {(() => {
        const imgBrand = imgManageId ? brands.find((b) => b.id === imgManageId) ?? null : null;
        return (
          <ImageManagerDialog
            brand={imgBrand}
            busy={imgBrand ? busy === `image:${imgBrand.id}` : false}
            onClose={() => setImgManageId(null)}
            onUpload={(f) => { if (imgBrand) void uploadAsset(imgBrand, "image", f); }}
            onRemove={async (idx) => { if (imgBrand) { const imgs: string[] = JSON.parse(imgBrand.productImages || "[]"); await patchBrand(imgBrand.id, { productImages: imgs.filter((_, i) => i !== idx) }); } }}
          />
        );
      })()}

      {/* 从 PDF 智能填充:上传 → 抽取(文本+视觉+内嵌图)→ 审阅 → 写入品牌套件 */}
      <BrandExtractDialog
        brand={extractFile && selected ? selected : null}
        file={extractFile}
        onClose={() => setExtractFile(null)}
        onSaved={load}
      />
    </div>
  );
}

/** 品牌套件资产卡:统一外观(图标+标签+内容区),点击进入对应编辑;busy 时盖 loading */
function AssetCard({ icon: Icon, label, hint, busy, onClick, children }: { icon: React.ComponentType<{ className?: string }>; label: string; hint: string; busy?: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button type="button" onClick={onClick} disabled={busy} className="canvas-floating-chrome relative rounded-xl border border-border bg-card p-4 text-left transition-shadow hover:shadow-sm disabled:cursor-wait">
      <div className="flex items-center gap-2 mb-2.5">
        <div className="min-w-0"><div className="font-semibold text-sm leading-tight">{label}</div><div className="text-[11px] text-muted-foreground leading-tight">{hint}</div></div>
      </div>
      <div className="min-h-14 flex items-center">{children}</div>
      {busy && <div className="absolute inset-0 grid place-items-center rounded-xl bg-background/60"><Loader2 className="size-5 animate-spin text-[#E87D70]" /></div>}
    </button>
  );
}

function AssetEmpty({ text }: { text: string }) {
  return <span className="inline-flex items-center gap-1.5 text-xs text-muted-foreground"><Upload className="size-3.5" /> {text}</span>;
}

/** 设计指南文本编辑弹窗(key 重挂载:初值从 prop 来,不在 effect 里同步 setState) */
function GuideEditDialog({ brand, onClose, onSave }: { brand: Brand | null; onClose: () => void; onSave: (text: string) => void }) {
  return (
    <Dialog open={!!brand} onOpenChange={(o) => { if (!o) onClose(); }}>
      <DialogContent className="canvas-floating-chrome max-w-lg">
        {brand && <GuideEditBody key={brand.id} initial={brand.designGuide || ""} onClose={onClose} onSave={onSave} />}
      </DialogContent>
    </Dialog>
  );
}

function GuideEditBody({ initial, onClose, onSave }: { initial: string; onClose: () => void; onSave: (text: string) => void }) {
  const [text, setText] = useState(initial);
  return (
    <>
      <DialogHeader>
        <DialogTitle>设计指南</DialogTitle>
        <DialogDescription>版式、留白、Logo 用法、图文规范等——生成时供 Agent 参考</DialogDescription>
      </DialogHeader>
      <Textarea value={text} onChange={(e) => setText(e.target.value)} className="min-h-48" placeholder="例如：主图统一左对齐留白 8%；Logo 只用深色版且不小于 32px；正文用思源黑体，标题不超两行…" />
      <DialogFooter>
        <Button variant="outline" onClick={onClose}>取消</Button>
        <Button onClick={() => onSave(text.trim())}>保存</Button>
      </DialogFooter>
    </>
  );
}

/** 图像资产管理弹窗:上传多张 + 删除 */
function ImageManagerDialog({ brand, busy, onClose, onUpload, onRemove }: { brand: Brand | null; busy: boolean; onClose: () => void; onUpload: (f: File) => void; onRemove: (idx: number) => void }) {
  const inputRef = useRef<HTMLInputElement>(null);
  const imgs: string[] = brand ? JSON.parse(brand.productImages || "[]") : [];
  return (
    <Dialog open={!!brand} onOpenChange={(o) => { if (!o) onClose(); }}>
      <DialogContent className="canvas-floating-chrome max-w-xl">
        <DialogHeader>
          <DialogTitle>品牌图像</DialogTitle>
          <DialogDescription>产品图、场景图、视觉素材——后续生成可复用</DialogDescription>
        </DialogHeader>
        <input ref={inputRef} type="file" accept="image/*" className="hidden" onChange={(e) => { const f = e.target.files?.[0]; if (f) onUpload(f); e.target.value = ""; }} />
        <div className="grid grid-cols-3 sm:grid-cols-4 gap-2 max-h-80 overflow-y-auto moyag-scroll">
          {imgs.map((u, i) => (
            <div key={i} className="relative group aspect-square rounded-lg border border-border overflow-hidden">
              <img src={u} alt="" className="size-full object-cover" />
              <button type="button" onClick={() => onRemove(i)} className="absolute top-1 right-1 grid size-6 place-items-center rounded-md bg-black/55 text-white opacity-0 group-hover:opacity-100 transition-opacity"><X className="size-3.5" /></button>
            </div>
          ))}
          <button type="button" onClick={() => inputRef.current?.click()} disabled={busy} className="aspect-square rounded-lg border-2 border-dashed border-border grid place-items-center text-muted-foreground hover:border-[#E87D70] hover:text-[#E87D70] disabled:cursor-wait">
            {busy ? <Loader2 className="size-5 animate-spin" /> : <Plus className="size-5" />}
          </button>
        </div>
        {imgs.length === 0 && !busy && <p className="text-xs text-muted-foreground text-center">还没有图像,点右侧 + 上传</p>}
      </DialogContent>
    </Dialog>
  );
}


function KitSection({ icon: SIcon, title }: { icon: React.ComponentType<{ className?: string }>; title: string }) {
  return (
    <div className="flex items-center gap-1.5 mb-3">
      <h2 className="text-sm font-semibold">{title}</h2>
    </div>
  );
}

function InfoCard({ title, children, full }: { title: string; children: React.ReactNode; full?: boolean }) {
  return (
    <div className={cn("canvas-floating-chrome rounded-xl border border-border bg-card p-4", full && "md:col-span-2")}>
      <div className="text-xs font-semibold text-muted-foreground mb-2">{title}</div>
      <div className="text-sm">{children}</div>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="text-xs font-medium text-muted-foreground mb-1 block">{label}</label>
      {children}
    </div>
  );
}
