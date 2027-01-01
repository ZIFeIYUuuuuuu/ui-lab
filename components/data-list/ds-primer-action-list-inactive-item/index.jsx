import { ActionList } from "@primer/react";
import { TableIcon } from "@primer/octicons-react";
import React from "react";

const projects = [
  { name: "Primer Backlog", scope: "GitHub" },
  { name: "Accessibility", scope: "GitHub" },
  { name: "Octicons", scope: "github/primer" },
  { name: "Primer React", scope: "github/primer" }
];

const Example = () => {
  return <ActionList aria-label="Project">
      {projects.map((project, index) => <ActionList.Item key={index} inactiveText={index === 1 ? "Unavailable due to an outage" : void 0}>
          <ActionList.LeadingVisual>
            <TableIcon />
          </ActionList.LeadingVisual>
          {project.name}
          <ActionList.Description variant="block">{project.scope}</ActionList.Description>
        </ActionList.Item>)}
    </ActionList>;
};
export default Example;
