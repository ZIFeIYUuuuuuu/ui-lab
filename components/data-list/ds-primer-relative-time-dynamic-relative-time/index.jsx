import React from "react";
import { Stack, Button, RelativeTime } from "@primer/react";

const Example = () => {
  const [time, setTime] = React.useState(false);
  return <Stack>
      <div>
        <Button onClick={() => setTime(!time)} aria-describedby="relative-time">
          Show {time ? "short" : "exact"} date
        </Button>
      </div>
      <div>
        <RelativeTime
    id="relative-time"
    date={/* @__PURE__ */ new Date("2020-01-01T00:00:00Z")}
    minute={time ? "2-digit" : void 0}
    hour={time ? "numeric" : void 0}
    day={time ? "2-digit" : void 0}
    month={time ? "short" : void 0}
    year={time ? "numeric" : void 0}
    timeZoneName={time ? "short" : void 0}
    prefix=""
    noTitle
  />
      </div>
    </Stack>;
};
export default Example;
