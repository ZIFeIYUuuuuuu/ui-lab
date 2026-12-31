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
  const [selectedIndices, setSelectedIndices] = React.useState([0]);
  const handleSelect = (index) => {
    if (selectedIndices.includes(index)) {
      setSelectedIndices(selectedIndices.filter((i) => i !== index));
    } else {
      setSelectedIndices([...selectedIndices, index]);
    }
  };
  return <ActionList selectionVariant="multiple" showDividers role="menu" aria-label="Project">
      {projects.map((project, index) => <ActionList.Item
    key={index}
    role="menuitemcheckbox"
    selected={selectedIndices.includes(index)}
    aria-checked={selectedIndices.includes(index)}
    onSelect={() => handleSelect(index)}
    disabled={index === 3 ? true : void 0}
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
