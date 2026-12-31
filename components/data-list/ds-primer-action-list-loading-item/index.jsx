import { ActionList } from "@primer/react";
import React from "react";

const projects = [
  { name: "Primer Backlog", scope: "GitHub" },
  { name: "Accessibility", scope: "GitHub" },
  { name: "Octicons", scope: "github/primer" },
  { name: "Primer React", scope: "github/primer" }
];

const Example = () => {
  return <ActionList aria-label="Project">
      {projects.map((project, index) => <ActionList.Item key={index} loading={index === 1}>
          {project.name}
          <ActionList.Description variant="block">{project.scope}</ActionList.Description>
        </ActionList.Item>)}
    </ActionList>;
};
export default Example;
