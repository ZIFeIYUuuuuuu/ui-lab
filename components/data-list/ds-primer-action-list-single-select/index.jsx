import React from "react";
import { ActionList } from "@primer/react";
import { TableIcon } from "@primer/octicons-react";

const projects = [
  { name: "Primer Backlog", scope: "GitHub" },
  { name: "Accessibility", scope: "GitHub" },
  { name: "Octicons", scope: "github/primer" },
  { name: "Primer React", scope: "github/primer" }
];

const Example = () => {
  const [selectedIndex, setSelectedIndex] = React.useState(0);
  return <ActionList selectionVariant="single" showDividers role="menu" aria-label="Project">
      {projects.map((project, index) => <ActionList.Item
    key={index}
    role="menuitemradio"
    selected={index === selectedIndex}
    aria-checked={index === selectedIndex}
    onSelect={() => setSelectedIndex(index)}
  >
          <ActionList.LeadingVisual>
            <TableIcon />
          </ActionList.LeadingVisual>
          {project.name}
          <ActionList.Description variant="block">{project.scope}</ActionList.Description>
        </ActionList.Item>)}
    </ActionList>;
};
export default Example;
