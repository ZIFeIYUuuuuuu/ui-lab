import React from "react";
import { Terminal } from "./index";

export default function Demo() {
  const [value, setValue] = React.useState(
    [
      "$ navigator.language",
      navigator.language,
      "$ location.host",
      location.host,
    ].join("\n"),
  );
  return <Terminal output={value} onClear={() => setValue("")} />;
}
