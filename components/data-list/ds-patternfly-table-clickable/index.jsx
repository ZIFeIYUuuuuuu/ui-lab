import React from "react";
import { useState } from "react";
import { Table, Thead, Tr, Th, Tbody, Td } from "@patternfly/react-table";
export const TableClickable = () => {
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
  const [selectedRepoName, setSelectedRepoName] = useState("");
  return <Table aria-label="Clickable table">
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
        {repositories.map((repo) => <Tr
    key={repo.name}
    onRowClick={() => setSelectedRepoName(repo.name)}
    isSelectable
    isClickable
    isRowSelected={selectedRepoName === repo.name}
  >
            <Td dataLabel={columnNames.name}>{repo.name}</Td>
            <Td dataLabel={columnNames.branches}>{repo.branches}</Td>
            <Td dataLabel={columnNames.prs}>{repo.prs}</Td>
            <Td dataLabel={columnNames.workspaces}>{repo.workspaces}</Td>
            <Td dataLabel={columnNames.lastCommit}>{repo.lastCommit}</Td>
          </Tr>)}
      </Tbody>
    </Table>;
};

export default TableClickable;
