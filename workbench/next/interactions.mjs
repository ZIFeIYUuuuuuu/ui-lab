import {
  byReference,
  interactionEntries,
} from "../sdk/interaction-registry.js";

// The browser picker and generator must agree on which recipes are safe to mount.
export function compatible(t, refs = [], locks = [], regions = []) {
  if (!t) return [];
  const submit = t.role === "submit" && t.tag === "button";
  if (t.auth && !submit) return [];
  const button =
    submit ||
    (t.role === "button" && t.tag === "button" && !t.controls?.inputs);
  const slot = button ? "self" : t.motionSlot;
  const selector = t.parts?.[slot];
  if (
    !selector ||
    regions.some(
      (region) =>
        region.selector === selector ||
        region.inside?.includes(selector) ||
        region.ancestors?.includes(selector) ||
        t.inside?.includes(region.selector),
    )
  )
    return [];
  const group = button
    ? "button"
    : (t.groupKind ??
      (slot === "self" && t.parts.card && t.role === "list"
        ? "cards"
        : "disclosure"));
  const pool = refs.length
    ? refs.map((id) => byReference.get(id)).filter(Boolean)
    : interactionEntries;
  return pool
    .filter(
      (recipe) =>
        recipe.group === group &&
        recipe.handler !== "source" &&
        (!submit || (recipe.submit && refs.includes(recipe.id))) &&
        !recipe.conflicts.some((lock) => locks.includes(lock)),
    )
    .map(({ id, kind, name, hint }) => ({ id, kind, name, hint, slot }));
}
export function describeMotion(motion) {
  const { id, slot, amount } = motion;
  const recipe = byReference.get(id);
  const hint =
    amount < 67 && recipe?.short ? recipe.short : (recipe?.hint ?? motion.hint);
  return { id, name: recipe?.name ?? motion.name, slot, hint };
}
export function sourceOnly(ids) {
  return ids.find((id) => byReference.get(id)?.handler === "source");
}
