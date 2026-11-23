import type { LicenseId, LicenseStatus } from "../schema.ts";
import { mayReturnSource } from "../license.ts";

export type LicenseClass = "A" | "B" | "C" | "D" | "E";
type Right = boolean | "conditional" | null;

export function describeRights(id: LicenseId, status: LicenseStatus, sourceAllowed: boolean) {
  const licenseClass: LicenseClass = status === "OPEN_CORE_PAID_EXTENSIONS" ? "C"
    : status === "OPEN_SOURCE" ? "A"
      : status === "FREE_RESTRICTED" ? "B"
        : status === "COMMERCIAL_ONLY" ? "D" : "E";
  const permissive = mayReturnSource(id, status);
  const allowed = permissive && sourceAllowed;
  const applicationOnly = id === "Commons Clause";
  const copyleft = id === "GPL" || id === "AGPL";
  const commercialUse: Right = permissive ? true : applicationOnly || copyleft ? "conditional" : licenseClass === "D" ? false : null;
  const modification: Right = permissive ? true : applicationOnly || copyleft ? "conditional" : null;
  const redistribution: Right = permissive ? "conditional" : applicationOnly ? false : copyleft ? "conditional" : null;
  return {
    licenseClass, commercialUse, modification, redistribution,
    publicRepositoryAllowed: allowed, internalPreviewAllowed: allowed,
    preserveNotice: permissive || applicationOnly || copyleft,
    reviewStatus: allowed || applicationOnly ? "reviewed" : "pending",
    restrictions: applicationOnly ? ["仅按具体许可将组件用于应用；UI Lab 的公开组件目录按禁止再分发处理。"]
      : copyleft ? ["需核对衍生作品、源码提供与对应版本的义务。"]
        : permissive ? ["保留相应许可证与版权声明；素材与文档需单独核对。"]
          : ["核对组件和载体的明确授权后再接入源码。"],
  } as const;
}
