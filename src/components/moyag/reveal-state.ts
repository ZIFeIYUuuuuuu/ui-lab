// 悬浮条(顶栏/左栏)隐现判定的纯函数:滞回 + 可选交互钉住。
// distance=指针到该条所贴屏幕边缘的距离px(顶栏=clientY,左栏=clientX)。
// pinned=交互钉住(下拉菜单展开/建项目中/飞出菜单开着):恒显,忽略距离——
// 否则鼠标移进菜单(>hideAt)那条栏就收起,portal 里的菜单成了孤儿。
export function nextRevealed(opts: {
  prev: boolean;
  distance: number;
  showAt: number;
  hideAt: number;
  pinned?: boolean;
}): boolean {
  const { prev, distance, showAt, hideAt, pinned } = opts;
  if (pinned) return true;
  return distance <= showAt ? true : distance > hideAt ? false : prev;
}
