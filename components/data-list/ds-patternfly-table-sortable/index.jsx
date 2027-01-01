import React from "react";
import { useState } from "react";
import { Table, Thead, Tr, Th, Tbody, Td } from "@patternfly/react-table";
export const TableSortable = () => {
  const repositories = [
    { name: "one", branches: "two", prs: "a", workspaces: "four", lastCommit: "five" },
    { name: "a", branches: "two", prs: "k", workspaces: "four", lastCommit: "five" },
    { name: "p", branches: "two", prs: "b", workspaces: "four", lastCommit: "five" }
  ];
  const columnNames = {
    name: "Repositories table header that goes on for a long time.",
    branches: "Branches table header that goes on for a long time.",
    prs: "Pull requests table header that goes on for a long time.",
    workspaces: "Workspaces table header that goes on for a long time.",
    lastCommit: "Last commit table header that goes on for a long time."
  };
  const [activeSortIndex, setActiveSortIndex] = useState(null);
  const [activeSortDirection, setActiveSortDirection] = useState(null);
  const getSortableRowValues = (repo) => {
    const { name, branches, prs, workspaces, lastCommit } = repo;
    return [name, branches, prs, workspaces, lastCommit];
  };
  let sortedRepositories = repositories;
  if (activeSortIndex !== null) {
    sortedRepositories = repositories.sort((a, b) => {
      const aValue = getSortableRowValues(a)[activeSortIndex];
      const bValue = getSortableRowValues(b)[activeSortIndex];
      if (typeof aValue === "number") {
        if (activeSortDirection === "asc") {
          return aValue - bValue;
        }
        return bValue - aValue;
      } else {
        if (activeSortDirection === "asc") {
          return aValue.localeCompare(bValue);
        }
        return bValue.localeCompare(aValue);
      }
    });
  }
  const getSortParams = (columnIndex) => ({
    sortBy: {
      index: activeSortIndex,
      direction: activeSortDirection,
      defaultDirection: "asc"
      // starting sort direction when first sorting a column. Defaults to 'asc'
    },
    onSort: (_event, index, direction) => {
      setActiveSortIndex(index);
      setActiveSortDirection(direction);
    },
    columnIndex
  });
  return <Table aria-label="Sortable table" ouiaId="SortableTable">
      <Thead>
        <Tr>
          <Th sort={getSortParams(0)}>{columnNames.name}</Th>
          <Th modifier="wrap">{columnNames.branches}</Th>
          <Th modifier="wrap" sort={getSortParams(2)} info={{ tooltip: "More information " }}>
            {columnNames.prs}
          </Th>
          <Th modifier="wrap">{columnNames.workspaces}</Th>
          <Th modifier="wrap">{columnNames.lastCommit}</Th>
        </Tr>
      </Thead>
      <Tbody>
        {sortedRepositories.map((repo, rowIndex) => <Tr key={rowIndex}>
            <Td dataLabel={columnNames.name}>{repo.name}</Td>
            <Td dataLabel={columnNames.branches}>{repo.branches}</Td>
            <Td dataLabel={columnNames.prs}>{repo.prs}</Td>
            <Td dataLabel={columnNames.workspaces}>{repo.workspaces}</Td>
            <Td dataLabel={columnNames.lastCommit}>{repo.lastCommit}</Td>
          </Tr>)}
      </Tbody>
    </Table>;
};

export default TableSortable;
