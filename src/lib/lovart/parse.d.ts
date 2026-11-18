/**
 * Lovart /chat/result 的解析 —— 把 items[] 拆成「给对话面板的文字」和「落画布的产物」。
 *
 * 返回形态(实测,不是文档抄的):
 *   data.items[] 有序交错
 *     { type:"assistant", text:"markdown" }                       → 文字气泡
 *     { type:"generator", artifacts:[{type,content}] }            → 产物
 *
 * ⚠️ **artifacts 数组顺序 ≠ 语义顺序**。实测同一次返回里数组是 [场景图,细节图,主图],
 *    而文字里写的是 1)主图 2)场景图 3)细节图。按数组顺序往九槽落位会把主图放错槽,
 *    且三张图都在、数量对、不报错 —— 是静默的错。
 *    本期已确认九槽错位可接受,故这里**不做语义定序**,只额外解析出 markdown 的
 *    `![alt](url)` 作为图片说明文案(captions),把对应关系保留下来备用。
 *    parse.test.ts 里有一条断言把「两者顺序不一致」这个事实钉住:
 *    哪天上游改成有序了,那条会红,提醒复查而不是悄悄依赖新行为。
 */
export interface LovartArtifactRaw {
    type?: string;
    content?: string;
}
export interface LovartItem {
    type?: string;
    text?: string;
    name?: string;
    artifacts?: LovartArtifactRaw[];
}
export interface LovartThreadResult {
    thread_id?: string;
    status?: string;
    items?: LovartItem[];
    pending_confirmation?: unknown;
}
export interface LovartArtifact {
    type: string;
    url: string;
}
export interface LovartCaption {
    alt: string;
    url: string;
}
export interface ParsedLovartResult {
    texts: string[];
    artifacts: LovartArtifact[];
    captions: LovartCaption[];
    /** 按 url 反查 markdown 里给它的说明文案 */
    captionFor(url: string): string | undefined;
}
export declare function parseResult(raw: LovartThreadResult | null | undefined): ParsedLovartResult;
