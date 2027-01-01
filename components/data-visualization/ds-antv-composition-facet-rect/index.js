import "../../_shared/system-stage.js";
import { Chart } from "@antv/g2";
const chart = new Chart({
  container: "container",
  paddingBottom: 60,
  paddingLeft: 60,
  autoFit: true
});
chart.options({
  type: "facetRect",
  data: {
    type: "fetch",
    value: new URL("./assets/b1c8773e7cc65c347f1b50.json", import.meta.url).href,
    transform: [
      {
        type: "map",
        callback: ({
          culmen_depth_mm: depth,
          culmen_length_mm: length,
          ...d
        }) => ({
          ...d,
          culmen_depth_mm: depth === "NaN" ? NaN : depth,
          culmen_length_mm: length === "NaN" ? NaN : length
        })
      }
    ]
  },
  encode: { x: "sex", y: "species" },
  children: [
    {
      type: "point",
      facet: false,
      frame: false,
      encode: { x: "culmen_depth_mm", y: "culmen_length_mm" },
      style: { fill: "#ddd", lineWidth: 0 }
    },
    {
      type: "point",
      encode: { x: "culmen_depth_mm", y: "culmen_length_mm", color: "island" }
    }
  ]
});
chart.render();
