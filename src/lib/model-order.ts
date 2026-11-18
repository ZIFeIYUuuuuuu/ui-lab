/**
 * 选择器排序 —— 「最新的放在最上面」。
 *
 * ⚠️ 上游给不出真正的发布时间:`/v1/models` 213 条的 `created` 全是同一个常量(1626777600),
 *    没有发布日期、没有评分。所以"最新"只能是启发式,规则如下(讲得清、可测、不拍脑袋):
 *      1. **自动同步进来的排最前** —— "上游最近才出现"是我们手上关于"新"最可靠的信号;
 *      2. 同层内按名字里的版本号降序(gpt-image-2.6 > 2.5 > 2;seedream 5.0 > 4.5);
 *      3. 版本相同保持原顺序(手工登记的顺序本身就是策划过的,别搅乱)。
 *
 * 不要把它塞进 enabledCatalog():`video-caps.pickFaceCapableModel()` 之类依赖"第一个命中",
 * 全局改序会静默改变那些回退选择的行为。只在展示层(目录接口 / 选择器)排序。
 */

/** 版本号兜底:没有版本的名字(如 local-video)排最后。 */
const NO_VERSION = -1;
/** 大于此值的数字不认作版本号,避开日期/时间戳(251128、20250929)。 */
const MAX_PLAUSIBLE_MAJOR = 50;

/**
 * 从模型 id 里取"版本分"(major.minor;如 2.6 → 2.6、v3 → 3)。
 * 取**第一个**像版本号的片段,所以 `gpt-image-2-4K` 得 2(不是 4),`doubao-seedream-4-5-251128` 得 4。
 */
export function mediaVersionScore(id: string): number {
  const tokens = String(id ?? "").split(/[-_/]+/).filter(Boolean);
  for (const token of tokens) {
    const m = token.match(/^[a-z]*v?(\d+)(?:[.](\d+))?[a-z]*$/i);
    if (!m) continue;
    const major = Number(m[1]);
    if (!Number.isFinite(major) || major > MAX_PLAUSIBLE_MAJOR) continue;
    const minor = m[2] !== undefined ? Number(m[2]) : 0;
    return major + Math.min(minor, 99) / 100;
  }
  return NO_VERSION;
}

/**
 * 最新在前。纯函数、稳定排序(同分保持入参顺序),可测。
 */
export function sortCatalogByRecency<T extends { id: string; auto?: boolean }>(models: T[]): T[] {
  return models
    .map((model, index) => ({ model, index }))
    .sort((a, b) => {
      const aAuto = a.model.auto ? 1 : 0;
      const bAuto = b.model.auto ? 1 : 0;
      if (aAuto !== bAuto) return bAuto - aAuto; // 自动同步的(最新接入)在前
      const aVersion = mediaVersionScore(a.model.id);
      const bVersion = mediaVersionScore(b.model.id);
      if (aVersion !== bVersion) return bVersion - aVersion; // 版本高的在前
      return a.index - b.index; // 稳定
    })
    .map((entry) => entry.model);
}
