import React from "react";
import { Timestamp } from "@patternfly/react-core/dist/esm/components/Timestamp/Timestamp.js";
export const TimestampCustomFormat = () => <Timestamp customFormat={{ year: "2-digit", month: "short", weekday: "short", day: "numeric", hour: "numeric" }} />;

export default TimestampCustomFormat;
