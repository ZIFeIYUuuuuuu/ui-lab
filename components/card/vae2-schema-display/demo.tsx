import React from "react";
import {
  SchemaDisplay,
  SchemaDisplayHeader,
  SchemaDisplayMethod,
  SchemaDisplayPath,
  SchemaDisplayContent,
  SchemaDisplayParameters,
} from "./index";

export default function Demo() {
  return (
    <SchemaDisplay
      method="GET"
      path="/projects/{id}"
      parameters={[
        {
          name: "id",
          type: "string",
          required: true,
          description: "Project identifier",
        },
      ]}
    >
      <SchemaDisplayHeader>
        <SchemaDisplayMethod />
        <SchemaDisplayPath />
      </SchemaDisplayHeader>
      <SchemaDisplayContent>
        <SchemaDisplayParameters />
      </SchemaDisplayContent>
    </SchemaDisplay>
  );
}
