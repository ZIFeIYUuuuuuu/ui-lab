/**
 * 「刚绑完品牌、但别重载整块画布」的覆盖态。
 *
 * 背景:`bindBrand` 原本靠 `setRetryNonce` 强制重拉来刷新 appliedBrand。代价是
 * `requestKey` 一变,`CanvasChatPanel` 与 `CanvasFlow` 双双卸载重挂 —— 输入框里没发的字、
 * 选中的技能、以及**已经排好、等你回「确认」的电商套图方案**全部丢掉。
 * 以前换品牌要去 Dock ③ 那个全屏面板,撞上的机会小;把控件放进输入框之后,
 * 「边写边换品牌」成了最自然的用法,也就成了最容易踩的雷。
 *
 * 而 `bindBrand` 本来就会再拉一次 `?view=canvas` 去问服务端「实际生效的是哪个」——
 * 答案已经在手上,没有任何理由为了它把整块画布推倒重来。
 *
 * 覆盖态**带 requestKey 戳**,靠它自失效,不用手写清理 effect
 * (与本文件所在组件里 `result.key === requestKey` 是同一套写法)。
 */

export interface AppliedBrand {
  id: string;
  name: string;
}

export interface BrandOverride {
  /** 打戳时的 requestKey(项目:重试序号:画布)。 */
  key: string;
  /** 服务端解析出的实际生效品牌;null=解绑后什么都不生效,**这也是一个有效答案**。 */
  brand: AppliedBrand | null;
}

/**
 * 决定这一帧该显示/注入哪个品牌。
 *
 * ⚠️两条不可省的规则:
 *  1. 戳对得上时**一律**用覆盖态,哪怕它是 null —— 解绑后若回落到 loaded,
 *     界面会把刚解绑的旧品牌又显示回来,而出图其实已经不带品牌了。
 *  2. 戳对不上时**一律**用 loaded —— 切项目/切画布/重试都会换戳,
 *     让陈旧覆盖态活下去就是「一整批图跑在错的品牌下」,正是 resolveBrand
 *     宁可失败关闭也要避免的那件事。
 */
export function resolveAppliedBrand(
  override: BrandOverride | null,
  loadedBrand: AppliedBrand | null,
  requestKey: string,
): AppliedBrand | null {
  if (override && override.key === requestKey) return override.brand;
  return loadedBrand;
}
