import React from "react";
import { useCallback, useState } from "react";
import { Table, Thead, Tr, Th, Tbody, Td } from "@patternfly/react-table";
export const TableFavoritable = () => {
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
  const [activeSortIndex, setActiveSortIndex] = useState();
  const [activeSortDirection, setActiveSortDirection] = useState();
  const [favoriteRepoNames, setFavoriteRepoNames] = useState([]);
  const setRepoFavorited = (repo, isFavoriting = true) => setFavoriteRepoNames((prevFavorites) => {
    const otherFavorites = prevFavorites.filter((r) => r !== repo.name);
    return isFavoriting ? [...otherFavorites, repo.name] : otherFavorites;
  });
  const isRepoFavorited = (repo) => favoriteRepoNames.includes(repo.name);
  const [headerFavorited, setHeaderFavorited] = useState(false);
  const getSortableRowValues = useCallback(
    (repo) => [isRepoFavorited(repo)],
    [activeSortIndex, activeSortDirection]
  );
  let sortedRepositories = repositories;
  if (activeSortIndex !== void 0) {
    sortedRepositories = repositories.sort((a, b) => {
      const aValue = getSortableRowValues(a)[activeSortIndex];
      const bValue = getSortableRowValues(b)[activeSortIndex];
      if (aValue === bValue) {
        return 0;
      }
      if (activeSortDirection === "asc") {
        return aValue > bValue ? 1 : -1;
      } else {
        return bValue > aValue ? 1 : -1;
      }
    });
  }
  const getSortParams = (columnIndex) => ({
    isFavorites: columnIndex === 0,
    // Not just statically true in case we add sorting on other columns later
    sortBy: {
      index: activeSortIndex,
      direction: activeSortDirection
    },
    onSort: (_event, index, direction) => {
      setActiveSortIndex(index);
      setActiveSortDirection(direction);
    },
    "aria-label": "Sort favorites",
    columnIndex,
    favoriteButtonProps: {
      favorited: headerFavorited,
      onClick: (_event) => {
        repositories.forEach((repo) => setRepoFavorited(repo, !headerFavorited));
        setHeaderFavorited(!headerFavorited);
      },
      "aria-label": headerFavorited ? "Unfavorite all" : "Favorite all"
    }
  });
  return <Table aria-label="Favoritable table" variant="compact">
      <Thead>
        <Tr>
          <Th sort={getSortParams(0)} />
          <Th>{columnNames.name}</Th>
          <Th>{columnNames.branches}</Th>
          <Th>{columnNames.prs}</Th>
          <Th>{columnNames.workspaces}</Th>
          <Th>{columnNames.lastCommit}</Th>
        </Tr>
      </Thead>
      <Tbody>
        {sortedRepositories.map((repo, rowIndex) => <Tr key={rowIndex}>
            <Td
    favorites={{
      isFavorited: isRepoFavorited(repo),
      onFavorite: (_event, isFavoriting) => {
        setRepoFavorited(repo, isFavoriting);
        if (isFavoriting && repositories.filter((r) => r !== repo).every((r) => favoriteRepoNames.includes(r.name))) {
          setHeaderFavorited(true);
        }
        if (!isFavoriting && favoriteRepoNames.length === 1 && favoriteRepoNames.includes(repo.name)) {
          setHeaderFavorited(false);
        }
      },
      rowIndex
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

export default TableFavoritable;
