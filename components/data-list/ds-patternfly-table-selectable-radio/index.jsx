import React from "react";
import { useState } from "react";
import { Table, Thead, Tr, Th, Tbody, Td } from "@patternfly/react-table";
export const TableSelectableRadio = () => {
  const repositories = [
    { name: "one", branches: "two", prs: "a", workspaces: "four", lastCommit: "five" },
    { name: "a", branches: "two", prs: "k", workspaces: "four", lastCommit: "five" },
    { name: "p", branches: "two", prs: "b", workspaces: "four", lastCommit: "five" }
  ];
  const columnNames = {
    name: "Repositories",
    branches: "Branches",
    prs: "Pull requests",
    workspaces: "Workspaces",
    lastCommit: "Last commit"
  };
  const isRepoSelectable = (repo) => repo.name !== "a";
  const [selectedRepoName, setSelectedRepoName] = useState(null);
  return <Table aria-label="Selectable table">
      <Thead>
        <Tr>
          <Th screenReaderText="Row select" />
          <Th>{columnNames.name}</Th>
          <Th>{columnNames.branches}</Th>
          <Th>{columnNames.prs}</Th>
          <Th>{columnNames.workspaces}</Th>
          <Th>{columnNames.lastCommit}</Th>
        </Tr>
      </Thead>
      <Tbody>
        {repositories.map((repo, rowIndex) => <Tr key={repo.name}>
            <Td
    select={{
      rowIndex,
      onSelect: () => setSelectedRepoName(repo.name),
      isSelected: selectedRepoName === repo.name,
      isDisabled: !isRepoSelectable(repo),
      variant: "radio"
    }}
  />
            <Td dataLabel={columnNames.name}>{repo.name}</Td>
            <Td dataLabel={columnNames.branches}>{repo.branches}</Td>
            <Td dataLabel={columnNames.prs}>{repo.prs}</Td>
            <Td dataLabel={columnNames.workspaces}>{repo.workspaces}</Td>
            <Td dataLabel={columnNames.lastCommit}>{repo.lastCommit}</Td>
          </Tr>)}
      </Tbody>
    </Table>;
};

export default TableSelectableRadio;
