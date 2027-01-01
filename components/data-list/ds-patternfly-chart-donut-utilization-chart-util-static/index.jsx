import React from "react";
import { ChartDonutThreshold, ChartDonutUtilization } from "@patternfly/react-charts/victory";
export const ChartUtilStatic = () => {
  const dataThreshold = [
    { x: "Warning at 60%", y: 60 },
    { x: "Danger at 90%", y: 90 }
  ];
  const dataUtil = { x: "Storage capacity", y: 45 };
  return <div style={{ height: "230px", width: "230px" }}>
      <ChartDonutThreshold
    ariaDesc="Storage capacity"
    ariaTitle="Donut utilization chart with static threshold example"
    constrainToVisibleArea
    data={dataThreshold}
    labels={({ datum }) => datum.x ? datum.x : null}
    name="chart10"
  >
        <ChartDonutUtilization
    data={dataUtil}
    labels={({ datum }) => datum.x ? `${datum.x}: ${datum.y}%` : null}
    subTitle="of 100 GBps"
    title="45%"
  />
      </ChartDonutThreshold>
    </div>;
};

export default ChartUtilStatic;
