import { searchExplorer } from "../../components/catalog";
import { readQuery } from "../../components/model";

export const runtime = "nodejs";

export async function GET(request: Request) {
  try {
    return Response.json(await searchExplorer(readQuery(new URL(request.url).searchParams)));
  } catch {
    return Response.json({ error: "暂时无法检索组件。" }, { status: 503 });
  }
}
