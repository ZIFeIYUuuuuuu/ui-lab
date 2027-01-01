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
    value: new URL("./assets/5d376bfdc943d4b2001b30.csv", import.meta.url).href
  },
  encode: { x: "letter", y: "frequency" },
  axis: { y: { labelFormatter: ".0%" } },
  interaction: {
    tooltip: {
      disableNative: true,
      // Disable pointerover and pointerout events.
      bounding: {
        x: -Infinity,
        y: -Infinity,
        width: Infinity,
        height: Infinity
      },
      mount: "body"
    }
  }
});
chart.on("plot:click", ({ offsetX, target }) => {
  chart.emit("tooltip:show", { offsetX, offsetY: 20, target });
});
chart.render();
