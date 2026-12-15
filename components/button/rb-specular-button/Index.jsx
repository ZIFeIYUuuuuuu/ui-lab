import React from "react";
import SpecularButton from "./SpecularButton.jsx";
export default function Index() {
  const [active, setActive] = React.useState(false);
  return (
    <SpecularButton onClick={() => setActive(!active)} aria-pressed={active}>
      {active ? "Saved" : "Save photo"}
    </SpecularButton>
  );
}
