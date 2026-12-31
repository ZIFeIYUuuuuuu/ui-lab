import "../../_shared/system-stage.js";
import { Chart } from "@antv/g2";
const chart = new Chart({
  container: "container",
  insetTop: 50,
  autoFit: true
});
chart.options({
  type: "view",
  data: {
    type: "fetch",
    value: new URL("./assets/9915a7ab74edd1a9191622.json", import.meta.url).href,
    transform: [
      {
        type: "fold",
        fields: ["blockchain", "nlp"],
        key: "type",
        value: "value"
      }
    ]
  },
  axis: { x: { labelAutoHide: "greedy" } },
  children: [
    {
      type: "line",
      encode: { x: (d) => new Date(d.date), y: "value", color: "type" }
    },
    {
      type: "text",
      data: [/* @__PURE__ */ new Date("2017-12-17"), 100],
      encode: { shape: "badge" },
      style: {
        text: "100",
        dy: -1,
        markerSize: 24,
        markerFill: "#6395FA",
        markerFillOpacity: 0.55
      }
    }
  ]
});
chart.render();
