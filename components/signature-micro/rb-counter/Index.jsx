import React from "react";

import Counter from "./Counter.jsx";

export default function Index() {
  const [value, setValue] = React.useState(1986);
  return (
    <button
      aria-label="增加计数"
      onClick={() => setValue(value + 137)}
      style={{
        background: "none",
        border: 0,
        color: "inherit",
        cursor: "pointer",
      }}
    >
      <Counter value={value} fontSize={68} fontWeight={600} />
    </button>
  );
}
