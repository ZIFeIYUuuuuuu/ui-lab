import "../../_shared/system-stage.js";
import { Chart } from "@antv/g2";
const chart = new Chart({
  container: "container",
  autoFit: true
});
chart.options({
  type: "interval",
  data: {
    type: "fetch",
    value: new URL("./assets/c40b62e35f399882e4b794.csv", import.meta.url).href
  },
  transform: [
    { type: "groupX", y: "count" },
    { type: "stackY", reverse: true, orderBy: "series" }
  ],
  encode: { x: (d) => new Date(d.date).getMonth(), color: "weather" },
  scale: {
    color: {
      domain: ["sun", "fog", "drizzle", "rain", "snow"],
      range: ["#e7ba52", "#c7c7c7", "#aec7e8", "#1f77b4", "#9467bd"]
    }
  }
});
chart.render();
