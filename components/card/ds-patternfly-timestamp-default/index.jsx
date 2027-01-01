import React from "react";
import { Timestamp } from "@patternfly/react-core/dist/esm/components/Timestamp/Timestamp.js";
export const TimestampDefault = () => <>
    <Timestamp />
    <br />
    <Timestamp shouldDisplayUTC />
  </>;

export default TimestampDefault;
