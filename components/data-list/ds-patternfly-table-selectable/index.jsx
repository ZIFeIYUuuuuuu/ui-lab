import React from "react";
import { useEffect, useState } from "react";
import { Table, Thead, Tr, Th, Tbody, Td } from "@patternfly/react-table";
export const TableSelectable = () => {
  const repositories = [
    { name: "one", branches: "two", prs: "a", workspaces: "four", lastCommit: "five" },
    { name: "a", branches: "two", prs: "k", workspaces: "four", lastCommit: "five" },
    { name: "b", branches: "two", prs: "k", workspaces: "four", lastCommit: "five" },
    { name: "c", branches: "two", prs: "k", workspaces: "four", lastCommit: "five" },
    { name: "d", branches: "two", prs: "k", workspaces: "four", lastCommit: "five" },
    { name: "e", branches: "two", prs: "b", workspaces: "four", lastCommit: "five" }
  ];
  const columnNames = {
    name: "Repositories",
    branches: "Branches",
    prs: "Pull requests",
    workspaces: "Workspaces",
    lastCommit: "Last commit"
  };
  const isRepoSelectable = (repo) => repo.name !== "a";
  const selectableRepos = repositories.filter(isRepoSelectable);
  const [selectedRepoNames, setSelectedRepoNames] = useState([]);
  const setRepoSelected = (repo, isSelecting = true) => setSelectedRepoNames((prevSelected) => {
    const otherSelectedRepoNames = prevSelected.filter((r) => r !== repo.name);
    return isSelecting && isRepoSelectable(repo) ? [...otherSelectedRepoNames, repo.name] : otherSelectedRepoNames;
  });
  const selectAllRepos = (isSelecting = true) => setSelectedRepoNames(isSelecting ? selectableRepos.map((r) => r.name) : []);
  const areAllReposSelected = selectedRepoNames.length === selectableRepos.length;
  const isRepoSelected = (repo) => selectedRepoNames.includes(repo.name);
  const [recentSelectedRowIndex, setRecentSelectedRowIndex] = useState(null);
  const [shifting, setShifting] = useState(false);
  const onSelectRepo = (repo, rowIndex, isSelecting) => {
    if (shifting && recentSelectedRowIndex !== null) {
      const numberSelected = rowIndex - recentSelectedRowIndex;
      const intermediateIndexes = numberSelected > 0 ? Array.from(new Array(numberSelected + 1), (_x, i) => i + recentSelectedRowIndex) : Array.from(new Array(Math.abs(numberSelected) + 1), (_x, i) => i + rowIndex);
      intermediateIndexes.forEach((index) => setRepoSelected(repositories[index], isSelecting));
    } else {
      setRepoSelected(repo, isSelecting);
    }
    setRecentSelectedRowIndex(rowIndex);
  };
  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === "Shift") {
        setShifting(true);
      }
    };
    const onKeyUp = (e) => {
      if (e.key === "Shift") {
        setShifting(false);
      }
    };
    document.addEventListener("keydown", onKeyDown);
    document.addEventListener("keyup", onKeyUp);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("keyup", onKeyUp);
    };
  }, []);
  return <Table aria-label="Selectable table">
      <Thead>
        <Tr>
          <Th
    select={{
      onSelect: (_event, isSelecting) => selectAllRepos(isSelecting),
      isSelected: areAllReposSelected
    }}
    aria-label="Row select"
  />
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
      onSelect: (_event, isSelecting) => onSelectRepo(repo, rowIndex, isSelecting),
      isSelected: isRepoSelected(repo),
      isDisabled: !isRepoSelectable(repo)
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

export default TableSelectable;
