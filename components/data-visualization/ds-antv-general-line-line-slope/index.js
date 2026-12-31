import "../../_shared/system-stage.js";
import { Chart } from "@antv/g2";
const chart = new Chart({
  container: "container",
  autoFit: true
});
chart.options({
  type: "line",
  data: {
    type: "fetch",
    value: new URL("./assets/09621cabbbe5c272d7c042.csv", import.meta.url).href
  },
  encode: { x: "year", y: "receipts", series: "country", color: "#000" },
  scale: { x: { type: "point", padding: 0.25 } },
  labels: [
    {
      text: (d) => `${d.country} ${d.receipts}`,
      selector: "first",
      transform: [{ type: "overlapDodgeY" }],
      fontSize: 10,
      dx: -3,
      textAlign: "end"
    },
    {
      text: (d) => `${d.receipts} ${d.country}`,
      selector: "last",
      transform: [{ type: "overlapDodgeY" }],
      fontSize: 10,
      dx: 3
    }
  ]
});
chart.render();
