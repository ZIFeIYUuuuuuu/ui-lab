/**
 * 「3D入口」临时总闸。20260902 上线做整体优化时关闭过三个提交入口;
 * 20261005 经确认重新放行。保留为急停开关:出问题改 `true` 即可恢复统一占位话术。
 *
 * 关闭方法:把 `MODEL3D_DEV_GATE` 改 `true`;调用点原样保留,不需要改业务代码。
 */
export const MODEL3D_DEV_GATE: boolean = false;
export const MODEL3D_DEV_NOTICE = "相关功能正在开发优化中,敬请期待";
