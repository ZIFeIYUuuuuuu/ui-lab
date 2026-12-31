import React from "react";
"use client";
import { SearchField } from "../../_shared/react-aria-starter/SearchField.jsx";
import { useState } from "react";
function Example() {
  let [search, setSearch] = useState("");
  let [submittedSearch, setSubmittedSearch] = useState("");
  return <div>
      <SearchField
    label="Search"
    placeholder="Search documents"
    value={search}
    onChange={setSearch}
    onSubmit={setSubmittedSearch}
  />

      <pre style={{ fontSize: 12 }}>
        Value: {search}{"\n"}
        Submitted value: {submittedSearch}
      </pre>
    </div>;
}

export default Example;
