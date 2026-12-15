import React from "react";

import ElasticSlider from "./ElasticSlider.jsx";

export default function Index() {
  return (
    <ElasticSlider
      defaultValue={64}
      thumb
      style={{ width: "min(76vw, 340px)" }}
    />
  );
}
