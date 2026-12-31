import "../../_shared/system-stage.js";
import { Chart } from "@antv/g2";
const chart = new Chart({
  container: "container",
  autoFit: true
});
chart.options({
  type: "facetRect",
  data: {
    type: "fetch",
    value: new URL("./assets/1d9eaf5539649622ea252a.json", import.meta.url).href,
    transform: [
      {
        type: "sortBy",
        fields: [["Survived", false]]
      }
    ]
  },
  encode: { x: "Class", y: "Sex" },
  children: [
    {
      type: "point",
      transform: [{ type: "pack" }],
      encode: { color: "Survived", shape: "point", size: 3 },
      tooltip: {
        title: "",
        items: ["pclass", "survived"]
      }
    }
  ]
});
chart.render();
