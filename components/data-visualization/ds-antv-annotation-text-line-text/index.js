import "../../_shared/system-stage.js";
import { Chart } from "@antv/g2";
const chart = new Chart({
  container: "container",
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
      style: {
        text: `2017-12-17, \u53D7\u6BD4\u7279\u5E01\u5F71\u54CD\uFF0Cblockchain \u641C\u7D22\u70ED\u5EA6\u8FBE\u5230\u5CF0\u503C\uFF1A100`,
        wordWrap: true,
        wordWrapWidth: 164,
        dx: -174,
        dy: 30,
        fill: "#2C3542",
        fillOpacity: 0.65,
        fontSize: 10,
        background: true,
        backgroundRadius: 2,
        connector: true,
        startMarker: true,
        startMarkerFill: "#2C3542",
        startMarkerFillOpacity: 0.65
      },
      tooltip: false
    }
  ]
});
chart.render();
