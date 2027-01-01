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
  const [selectedIndice, setSelectedIndice] = React.useState(0);
  const handleSelect = (index) => {
    setSelectedIndice(index);
  };
  return <ActionList selectionVariant="single" role="listbox" aria-label="Projects">
      {projects.map((project, index) => <ActionList.Item
    key={index}
    selected={selectedIndice === index}
    aria-checked={selectedIndice === index}
    onSelect={() => handleSelect(index)}
    disabled={index === 3 ? true : void 0}
    role="option"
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
