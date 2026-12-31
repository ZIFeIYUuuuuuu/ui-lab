import React from "react";
import { ChartDonutUtilization } from "@patternfly/react-charts/victory";
export const ChartUtilBasic = () => {
  const data = { x: "GBps capacity", y: 75 };
  return <div style={{ height: "230px", width: "230px" }}>
      <ChartDonutUtilization
    ariaDesc="Storage capacity"
    ariaTitle="Donut utilization chart example"
    constrainToVisibleArea
    data={data}
    labels={({ datum }) => datum.x ? `${datum.x}: ${datum.y}%` : null}
    name="chart1"
    subTitle="of 100 GBps"
    title="75%"
  />
    </div>;
};

export default ChartUtilBasic;
