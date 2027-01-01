import "../../_shared/system-stage.js";
import { Chart } from "@antv/g2";
const chart = new Chart({
  container: "container",
  paddingLeft: 60,
  paddingBottom: 60,
  autoFit: true
});
chart.options({
  type: "repeatMatrix",
  data: {
    type: "fetch",
    value: new URL("./assets/0f7decca9bd0736e275758.json", import.meta.url).href,
    transform: [
      {
        type: "map",
        callback: ({ date, ...d }) => ({
          ...d,
          date: new Date(date).getMonth() + ""
        })
      }
    ]
  },
  encode: { y: ["temp_max", "precipitation", "wind"], x: "date" },
  children: [
    {
      type: "line",
      transform: [{ type: "groupX", y: "mean" }],
      encode: { color: "location" },
      scale: { y: { zero: true } }
    }
  ]
});
chart.render();
