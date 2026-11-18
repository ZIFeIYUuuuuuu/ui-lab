/**
 * 资料库分区跳转意图 —— 与视图/组件解耦的极小模块(无 React、无重依赖),
 * 供画布 Dock / 首页 / 画布右栏等入口在导航到 resources 前指定要落地的分区。
 *
 * 用法:调用方先 setResourcesInitialTab(tab),再 go("resources")。
 * ResourcesView 挂载时 peek 读取初值、并在挂载 effect 里 clear 清空。
 * 从其它视图进入 resources 必然是全新挂载,故"读一次"即确定,无事件竞态;
 * peek/clear 分离(读不清、清在 effect)使其在 React StrictMode 双调用下也稳。
 */

// 2026-07-19 曾做减法把灵感库分区从资料库撤下(唯一入口=画布②创意库);
// 2026-07-20 用户拍板恢复资料库左栏的灵感库占位(第三位),与画布②创意库双入口并存、内容同宗
// 2026-08-12 车 3 加「产品库」:紧挨品牌库(两者同宗——品牌管调性,产品管主体)
export type ResourcesTab = "brands" | "products" | "materials" | "inspiration" | "shared";

let pendingResourcesTab: ResourcesTab | null = null;

export function setResourcesInitialTab(tab: ResourcesTab) {
  pendingResourcesTab = tab;
}

/** 只读初值,不清空(供 useState 初始化,StrictMode 双调用返回同值) */
export function peekResourcesInitialTab(): ResourcesTab | null {
  return pendingResourcesTab;
}

/** 消费后清空(供挂载 effect 调用,渲染期不产生副作用) */
export function clearResourcesInitialTab() {
  pendingResourcesTab = null;
}

/** 同视图内切分区的事件名。
 *  ⚠️上面那套「设初值 → go」只在 **ResourcesView 全新挂载**时生效。
 *  从品牌库弹窗跳产品库时 ResourcesView 已经挂着,go("resources") 不会让它重挂 ——
 *  只设初值的话点了毫无反应。所以同视图这条路径必须走事件。 */
export const RESOURCES_TAB_EVENT = "moyag:resources-tab";

/** 两条路都覆盖:设初值管「还没挂载」,派事件管「已经挂着」。调用方只管调它。 */
export function requestResourcesTab(tab: ResourcesTab) {
  setResourcesInitialTab(tab);
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent<ResourcesTab>(RESOURCES_TAB_EVENT, { detail: tab }));
  }
}
