import "../../_shared/system-stage.js";
import { Chart } from "@antv/g2";
const chart = new Chart({
  container: "container",
  autoFit: true
});
const encode = { x: (d) => new Date(d.year), y: "population", color: "#333" };
chart.options({
  type: "view",
  data: {
    type: "fetch",
    value: new URL("./assets/bd82b76c15fcb75a067f7e.json", import.meta.url).href
  },
  interaction: { legendFilter: false },
  children: [
    {
      type: "rangeX",
      data: [
        { year: [/* @__PURE__ */ new Date("1933"), /* @__PURE__ */ new Date("1945")], event: "Nazi Rule" },
        {
          year: [/* @__PURE__ */ new Date("1948"), /* @__PURE__ */ new Date("1989")],
          event: "GDR (East Germany)"
        }
      ],
      encode: { x: "year", color: "event" },
      scale: { color: { independent: true, range: ["#FAAD14", "#30BF78"] } },
      style: { fillOpacity: 0.75 },
      tooltip: false
    },
    {
      type: "line",
      encode
    },
    {
      type: "point",
      encode,
      style: { lineWidth: 1.5 },
      tooltip: false
    }
  ]
});
chart.render();
