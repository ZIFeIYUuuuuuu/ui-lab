import React from "react";
import { Fragment, useState } from "react";
import { ToggleGroup } from "@patternfly/react-core/dist/esm/components/ToggleGroup/ToggleGroup.js";
import { ToggleGroupItem } from "@patternfly/react-core/dist/esm/components/ToggleGroup/ToggleGroupItem.js";
import { Table, Caption, Thead, Tr, Th, Tbody, Td } from "@patternfly/react-table";
export const TableBasic = () => {
  const repositories = [
    { name: "one", branches: "two", prs: "three", workspaces: "four", lastCommit: "five" },
    { name: "one - 2", branches: null, prs: null, workspaces: "four - 2", lastCommit: "five - 2" },
    { name: "one - 3", branches: "two - 3", prs: "three - 3", workspaces: "four - 3", lastCommit: "five - 3" }
  ];
  const columnNames = {
    name: "Repositories",
    branches: "Branches",
    prs: "Pull requests",
    workspaces: "Workspaces",
    lastCommit: "Last commit"
  };
  const [exampleChoice, setExampleChoice] = useState("");
  const onExampleTypeChange = (event, _isSelected) => {
    const id = event.currentTarget.id;
    setExampleChoice(exampleChoice === id ? "" : id);
  };
  return <Fragment>
      <ToggleGroup aria-label="Default with single selectable">
        <ToggleGroupItem
    text="Compact"
    buttonId="compact"
    isSelected={exampleChoice === "compact"}
    onChange={onExampleTypeChange}
  />
        <ToggleGroupItem
    text="Compact borderless"
    buttonId="compactBorderless"
    isSelected={exampleChoice === "compactBorderless"}
    onChange={onExampleTypeChange}
  />
      </ToggleGroup>
      <Table
    aria-label="Simple table"
    variant={exampleChoice === "compact" || exampleChoice === "compactBorderless" ? "compact" : void 0}
    borders={exampleChoice !== "compactBorderless"}
  >
        <Caption>Simple table using composable components</Caption>
        <Thead>
          <Tr>
            <Th>{columnNames.name}</Th>
            <Th>{columnNames.branches}</Th>
            <Th>{columnNames.prs}</Th>
            <Th>{columnNames.workspaces}</Th>
            <Th>{columnNames.lastCommit}</Th>
          </Tr>
        </Thead>
        <Tbody>
          {repositories.map((repo) => <Tr key={repo.name}>
              <Td dataLabel={columnNames.name}>{repo.name}</Td>
              <Td dataLabel={columnNames.branches}>{repo.branches}</Td>
              <Td dataLabel={columnNames.prs}>{repo.prs}</Td>
              <Td dataLabel={columnNames.workspaces}>{repo.workspaces}</Td>
              <Td dataLabel={columnNames.lastCommit}>{repo.lastCommit}</Td>
            </Tr>)}
        </Tbody>
      </Table>
    </Fragment>;
};

export default TableBasic;
