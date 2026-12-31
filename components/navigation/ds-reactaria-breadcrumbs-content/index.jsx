import React from "react";
"use client";
import { Breadcrumbs, Breadcrumb } from "../../_shared/react-aria-starter/Breadcrumbs.jsx";
import { useState } from "react";
function Example() {
  let [breadcrumbs, setBreadcrumbs] = useState([
    { id: 1, label: "Home" },
    { id: 2, label: "Trendy" },
    { id: 3, label: "March 2022 Assets" }
  ]);
  let navigate = (id) => {
    let i = breadcrumbs.findIndex((item) => item.id === id);
    setBreadcrumbs(breadcrumbs.slice(0, i + 1));
  };
  return <Breadcrumbs items={breadcrumbs} onAction={navigate}>
      {(item) => <Breadcrumb>{item.label}</Breadcrumb>}
    </Breadcrumbs>;
}

export default Example;
