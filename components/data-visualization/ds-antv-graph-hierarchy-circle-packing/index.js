import "../../_shared/system-stage.js";
import { Chart } from "@antv/g2";
import { interpolateHcl } from "d3-interpolate";
const chart = new Chart({
  container: "container",
  autoFit: true
});
chart.options({
  type: "pack",
  data: {
    type: "fetch",
    value: new URL("./assets/c8fcbe34a6e15c05970464.json", import.meta.url).href
  },
  layout: {
    padding: 5
  },
  encode: { value: "value", color: "depth" },
  scale: {
    color: {
      domain: [0, 5],
      range: ["hsl(152,80%,80%)", "hsl(228,30%,40%)"],
      interpolate: interpolateHcl
    }
  },
  legend: false,
  style: {
    labelText: (d) => d.r >= 10 && d.height === 0 ? `${d.data.name}` : ""
  }
});
chart.render();
