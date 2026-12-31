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
    value: new URL("./assets/b1c8773e7cc65c347f1b50.json", import.meta.url).href,
    transform: [
      {
        type: "map",
        callback: (d) => ({ ...d, body_mass_g: +d.body_mass_g })
      }
    ]
  },
  children: [
    {
      type: "point",
      encode: { x: "body_mass_g", y: "species" },
      style: { stroke: "#000" },
      tooltip: { items: [{ channel: "x" }] }
    },
    {
      type: "link",
      transform: [{ type: "groupY", x: "min", x1: "max" }],
      encode: { x: "body_mass_g", y: "species" },
      style: { stroke: "#000" },
      tooltip: false
    },
    {
      type: "point",
      transform: [{ type: "groupY", x: "median" }],
      encode: { y: "species", x: "body_mass_g", shape: "line", size: 12 },
      style: { stroke: "red" },
      tooltip: { items: [{ channel: "x" }] }
    }
  ]
});
chart.render();
