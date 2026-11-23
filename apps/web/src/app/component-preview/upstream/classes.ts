type ClassValue = string | false | null | undefined | Record<string, boolean>;

export function cn(...classes: ClassValue[]) {
  return classes.flatMap((value) => typeof value === "object" && value
    ? Object.keys(value).filter((name) => value[name])
    : typeof value === "string" ? [value] : []).join(" ");
}
