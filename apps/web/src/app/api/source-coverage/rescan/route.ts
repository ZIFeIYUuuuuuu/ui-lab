import { getLibrary } from "@ui-lab/component-registry";
import { rescanRegisteredSource } from "@ui-lab/component-registry/rescan";

export const runtime = "nodejs";

let scanning = false;

export async function POST(request: Request) {
  const url = new URL(request.url);
  const currentOrigin = url.protocol + "//" + request.headers.get("host");
  if (request.headers.get("origin") !== currentOrigin) return Response.json({ error: "请从本地来源工作台发起扫描。" }, { status: 403 });
  const source = url.searchParams.get("source");
  if (!source || !getLibrary(source)) return Response.json({ error: "未知的登记来源。" }, { status: 404 });
  if (scanning) return Response.json({ error: "已有来源正在扫描。" }, { status: 409 });
  scanning = true;
  try {
    const result = await rescanRegisteredSource(source);
    return result ? Response.json(result) : Response.json({ error: "暂无可运行的采集规则。" }, { status: 404 });
  } catch {
    return Response.json({ error: "无法完成固定版本复扫。请确认网络和 GitHub 访问额度。" }, { status: 502 });
  } finally { scanning = false; }
}
