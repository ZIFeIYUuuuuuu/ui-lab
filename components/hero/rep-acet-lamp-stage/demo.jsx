import React from "react";
export default function Demo() {
  const ref = React.useRef(null);
  return (
    <main ref={ref}>
      <i />
      <h1>
        Build lamps
        <br />
        the right way
      </h1>
    </main>
  );
}
