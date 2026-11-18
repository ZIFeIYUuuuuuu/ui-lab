/**
 * Commercial imagery behavior guard shared by every template that may show people.
 * It prevents plausible-looking but commercially unusable behavior such as feet on tables.
 */
export const COMMERCIAL_BEHAVIOR_LOCK =
  "Human behavior must follow public etiquette and the norms of the setting. " +
  "Feet and shoes must remain on the floor; never place feet, shoes or legs on tables, " +
  "chairs, seats, counters or other shared surfaces. Never climb or stand on furniture, " +
  "litter, or perform unsafe, unhygienic or antisocial actions. Use natural, respectful, " +
  "age-appropriate body language suitable for a commercial image.";

/**
 * Mirror/selfie perspective guard: mild camera perspective is acceptable, but the product
 * must never change apparent real-world size or detach from the person's scale.
 */
export const COMMERCIAL_PERSPECTIVE_LOCK =
  "PERSPECTIVE & SCALE: preserve realistic human-to-product scale and one coherent camera " +
  "perspective. A mirror selfie may show mild near-large/far-small depth, but never exaggerate " +
  "it: no oversized head or body, extra-long limbs, giant or shrunken product, giant or shrunken " +
  "shoes, floating or disconnected body parts, warped mirror frame, or impossible vanishing " +
  "points. The product must remain true-to-life in size relative to the person and environment.";
