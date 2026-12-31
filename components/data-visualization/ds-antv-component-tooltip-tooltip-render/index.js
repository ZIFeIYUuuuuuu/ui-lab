import "../../_shared/system-stage.js";
import { Chart } from "@antv/g2";
const chart = new Chart({
  container: "container",
  autoFit: true
});
chart.options({
  type: "interval",
  interaction: {
    tooltip: {
      render: (event, { title, items }) => `
  <div
    style="
      width: 300px;
      background: #f2f2f2;
      border-radius: 10px;
      flex-direction: column;
      justify-content: center;
      align-items: center;
      padding: 10px;
      margin: -12px;
    "
  >
    <h2
      style="
        margin-bottom: 9px;
        font-size: 18px;
        line-height: 30px;
        font-weight: 500px"
    >
      Letter: ${title}
    </h2>
    ${items.map(
        (item) => `<div style="font-size: 16px; color: #666">name: ${item.name}
          <br/>
          value:
          <div style="width:${item.value * 1e3}px;height:10px;display:inline-block;background:${item.color}"></div>
          ${item.value}
        </div>`
      ).join("")}
  </div>
  `
    }
  },
  data: {
    type: "fetch",
    value: new URL("./assets/5d376bfdc943d4b2001b30.csv", import.meta.url).href
  },
  transform: [{ type: "sortX", by: "y", reverse: true }],
  encode: { x: "letter", y: "frequency" }
});
chart.render();
