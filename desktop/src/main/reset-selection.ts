import type { State } from "../shared/contracts";
export function resetSelection(state: State) {
  Object.assign(state, {
    diagnosis: null,
    methods: [],
    advice: "",
    adjustments: {},
    scope: undefined,
    parentView: undefined,
    saved: null,
    track: "source",
    picking: false,
    target: null,
    metrics: null,
    references: [],
    compatible: [],
    locks: [],
    properties: [],
    cards: [],
    steps: [],
    current: "original",
    kept: null,
    compare: false,
    review: null,
    task: null,
  });
}
