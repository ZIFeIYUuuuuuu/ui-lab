import "../../_shared/system-stage.js";
import { Chart } from "@antv/g2";
const chart = new Chart({
  container: "container",
  autoFit: true
});
chart.options({
  type: "point",
  data: {
    type: "fetch",
    value: new URL("./assets/d2d4c5fdd08acc5acbf731.json", import.meta.url).href
  },
  encode: { x: "IMDB Rating", y: "Rotten Tomatoes Rating", shape: "point" },
  transform: [{ type: "bin", size: "count", thresholdsX: 10, thresholdsY: 10 }],
  tooltip: {
    title: { channel: "size" },
    items: [
      (d, i, data, column) => ({
        name: "IMDB Rating",
        value: `${column.x.value[i]}, ${column.x1.value[i]}`
      }),
      (d, i, data, column) => ({
        name: "Rotten Tomatoes Rating",
        value: `${column.y.value[i]}, ${column.y1.value[i]}`
      })
    ]
  }
});
chart.render();
