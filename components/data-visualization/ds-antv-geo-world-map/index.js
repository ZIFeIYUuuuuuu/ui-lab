import "../../_shared/system-stage.js";
import { Chart, register } from "@antv/g2";
import { feature } from "topojson-client";
register("data.feature", ({ name }) => {
  return (data) => feature(data, data.objects[name]).features;
});
const chart = new Chart({
  container: "container",
  autoFit: true
});
chart.options({
  type: "geoView",
  coordinate: { type: "orthographic" },
  children: [
    {
      type: "geoPath",
      data: { type: "graticule10" },
      style: { stroke: "#ccc", fill: "none" }
    },
    {
      type: "geoPath",
      data: {
        type: "fetch",
        value: new URL("./assets/f30831397390986f42a239.json", import.meta.url).href,
        transform: [{ type: "feature", name: "land" }]
      },
      style: { fill: "black" }
    },
    {
      type: "geoPath",
      data: { type: "sphere" },
      style: { stroke: "black", fill: "none" }
    }
  ]
});
chart.render();
