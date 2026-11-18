/**
 * 参考图数量上限 —— 单独成模块的唯一理由:**前后端要用同一个数字,而前端不能引 image-provider**。
 *
 * 上限本身是上游多模态通道的约束(一条 chat 消息里塞多少张 image_url),裁剪发生在
 * `collectReferenceUrls`(服务端)。但客户端也必须知道它:上传多图时要据此决定给几张打编号标记,
 * 否则用户传 10 张、界面显示 10 张都是参考图,服务端却安静地只送 6 张 —— 这正是本仓明令禁止的静默截断。
 *
 * ⚠️ 不要把这个常量抄到组件里。`image-provider.ts` 从这里 re-export,两侧永远是同一个数;
 * 抄一份就等着它们某天各说各话。
 */
export const MAX_REFERENCE_IMAGES = 6;

/**
 * 组装一轮真正要送出去的参考图清单:主图排第一,其余按标记序,去重后按上限封顶。
 *
 * 为什么必须在客户端就归一好、而不是把两个字段丢给服务端各自校验:
 *   ① 服务端 `collectReferenceUrls` 合并的是 `[单数, ...复数]` 并在第 N 张 break。只校验复数那一个
 *      数组的话,「单数 + 6 张复数」= 合并 7 张,第 7 张被安静吃掉 —— 本仓明令禁止的静默丢。
 *   ② 画布上的标记数**没有历史上限**(见 upload-intake 的 planReferenceIntake 头注:老画布可能
 *      已经手动标超;再制节点还会把 markNumber 一起复制)。不 clamp 就直接把超限数组发上去,
 *      路由 400,而那是**整轮对话都发不出去**,比少送一张图糟得多。
 *   ③ 判据必须是"去重后的总数"而不是 `marks.length`:1 张标记 + 1 张 @提及/手动挂的参考图
 *      也是两张,按 marks.length 判会漏发。
 */
export function buildReferenceUrlList(
  primary: string | undefined | null,
  markUrls: readonly (string | undefined | null)[],
  cap: number = MAX_REFERENCE_IMAGES,
): string[] {
  const out: string[] = [];
  for (const url of [primary, ...markUrls]) {
    if (typeof url !== "string" || !url || out.includes(url)) continue;
    out.push(url);
    if (out.length >= cap) break;
  }
  return out;
}
