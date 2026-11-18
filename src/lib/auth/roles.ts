/**
 * 角色排序 —— 唯一判定源。
 *
 * 为什么要有本模块:此前全仓 30 处写的是 `role === "platform_admin"` 硬相等。
 * 新增更高位角色时,硬相等会把**上位角色判为无权** —— 新号权限反而小于 admin。
 * 一律改走 isPlatformAdmin(),将来新增上位角色只需在 ROLE_RANK 加一行。
 *
 * 本模块必须**零依赖**(不引 db/next/env):前端 admin.tsx、profile.tsx 也要引它,
 * 引了 DB 会把整条服务端链打进浏览器包。
 */
export const SUPER_ADMIN_ROLE = "super_admin";

/** 数值越大权限越高。未列出的角色一律按 -1(最低)处理,绝不提权。 */
export const ROLE_RANK: Record<string, number> = {
  member: 0,
  tenant_admin: 1,
  platform_admin: 2,
  super_admin: 3,
};

/**
 * 未知角色 → -1。
 * 用 hasOwnProperty 而不是 `ROLE_RANK[role] ?? -1`:后者会让 `__proto__`、`constructor`
 * 一类原型链上的键取到函数/对象,`>=` 比较的结果就不再受控。
 */
function rank(role: string | null | undefined): number {
  if (!role) return -1;
  if (!Object.prototype.hasOwnProperty.call(ROLE_RANK, role)) return -1;
  return ROLE_RANK[role];
}

/** 平台级管理员及以上(platform_admin / super_admin)。替代所有 role === "platform_admin"。 */
export function isPlatformAdmin(role: string | null | undefined): boolean {
  return rank(role) >= ROLE_RANK.platform_admin;
}

/** 仅 super_admin 及以上。用于「只有它能产出」这类独占判定。 */
export function isSuperAdmin(role: string | null | undefined): boolean {
  return rank(role) >= ROLE_RANK.super_admin;
}
