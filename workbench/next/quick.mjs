import { recipes } from "../sdk/interaction-registry.js";
import { draft } from "./composition.mjs";
import { attach } from "./motion-source.mjs";
import { describeMotion } from "./interactions.mjs";

// The first pass works with the unmodified host. A second pass carries the same
// behavior into a denser or more spacious treatment, within the selected slots.
export function quickDeck(opts, available) {
  const target = opts.target;
  const cards = [];
  for (const styled of target.auth ? [false] : [false, true]) {
    if (styled && target.groupKind === "tools") continue;
    if (styled && (opts.amount < 34 || opts.locks.includes("layout"))) continue;
    for (const m of available) {
      const { group, options = {} } = recipes[m.kind];
      const hint = describeMotion({ ...m, amount: opts.amount }).hint;
      const { v, add } = draft(
        target,
        (styled ? "精调 · " : "") + m.name,
        hint,
        [m.id],
        ["principle/map-wxad-making-fluid-interfaces-3"],
      );
      attach(v, target, m, opts.amount);
      if (styled) {
        if (group === "button") {
          add("self", {
            "border-radius": (options.styledRadius ?? 22) + "px",
            "padding-inline": "18px",
            "min-height": "42px",
          });
        } else if (target.parts.card) {
          add("card", {
            "border-radius": (options.styledRadius ?? 20) + "px",
            padding: "16px",
            gap: "10px",
          });
          add("self", { gap: "14px" });
          if (options.columns)
            add(
              "self",
              {
                "grid-template-columns":
                  "repeat(" + options.columns + ",minmax(0,1fr))",
              },
              "",
              "desktop",
            );
        } else {
          add(m.slot, {
            gap: "6px",
            padding: "5px",
            "border-radius": "18px",
            "box-shadow": "inset 0 0 0 1px #69988455",
          });
          add(
            m.slot,
            {
              "border-radius": (options.styledRadius ?? 22) + "px",
              "min-height": "38px",
              "padding-inline": "12px",
            },
            " > button",
          );
        }
      }
      cards.push(v);
    }
  }
  return cards;
}
