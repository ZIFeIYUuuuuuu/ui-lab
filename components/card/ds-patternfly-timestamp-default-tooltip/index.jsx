import React from "react";
import { Timestamp, TimestampTooltipVariant } from "@patternfly/react-core/dist/esm/components/Timestamp/Timestamp.js";
export const TimestampDefaultTooltip = () => {
  const currentDate = /* @__PURE__ */ new Date("2025-04-21T14:30:00");
  return <>
      <Timestamp date={currentDate} tooltip={{ variant: TimestampTooltipVariant.default }} />
      <br />
      <br />
      <Timestamp
    date={currentDate}
    tooltip={{ variant: TimestampTooltipVariant.default, suffix: "Coordinated Universal Time (UTC)" }}
  />
    </>;
};

export default TimestampDefaultTooltip;
