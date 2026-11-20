import type { LicenseId, LicenseStatus } from "./schema.ts";

const permissive = new Set<LicenseId>(["MIT", "Apache-2.0", "BSD-2-Clause", "BSD-3-Clause"]);

export function mayReturnSource(id: LicenseId, status: LicenseStatus) {
  return status === "OPEN_SOURCE" && permissive.has(id);
}

export function licenseStatus(id: LicenseId): LicenseStatus {
  if (permissive.has(id) || id === "GPL" || id === "AGPL") return "OPEN_SOURCE";
  if (id === "Commons Clause" || id === "Custom") return "FREE_RESTRICTED";
  if (id === "Commercial") return "COMMERCIAL_ONLY";
  return "UNKNOWN";
}

export function licenseFromIdentifier(value: string): LicenseId {
  const identifier = value.trim();
  if (/commons clause/i.test(identifier)) return "Commons Clause";
  if (/^AGPL(?:-\d\.\d(?:-(?:only|or-later)|\+)?)?$/.test(identifier)) return "AGPL";
  if (/^GPL(?:-\d\.\d(?:-(?:only|or-later)|\+)?)?$/.test(identifier)) return "GPL";
  if (permissive.has(identifier as LicenseId)) return identifier as LicenseId;
  if (/^(?:commercial|proprietary)$/i.test(identifier)) return "Commercial";
  return identifier && !/^(?:unknown|unlicensed)$/i.test(identifier) ? "Custom" : "Unknown";
}

export function licenseFromText(content: string): LicenseId {
  if (/commons clause/i.test(content)) return "Commons Clause";
  if (/GNU Affero General Public License/i.test(content)) return "AGPL";
  if (/GNU General Public License/i.test(content)) return "GPL";
  if (/Apache License/i.test(content) && /Version 2\.0/i.test(content)) return "Apache-2.0";
  if (/Redistribution and use in source and binary forms/i.test(content)) {
    return /Neither the name|nor the names of its contributors/i.test(content) ? "BSD-3-Clause" : "BSD-2-Clause";
  }
  if (/permission is hereby granted, free of charge/i.test(content)
    && /the software is provided ["“]as is["”]/i.test(content)) return "MIT";
  return content.trim() ? "Custom" : "Unknown";
}

export function fileLicenseOverride(content: string): LicenseId | undefined {
  const markers = [...content.matchAll(/SPDX-License-Identifier:\s*([^\r\n*]+)/g)].map((match) => licenseFromIdentifier(match[1]));
  if (new Set(markers).size > 1) return "Custom";
  if (markers[0]) return markers[0];
  if (/all rights reserved|do not redistribute|commercial license required/i.test(content.slice(0, 3000))) return "Custom";
  return undefined;
}
