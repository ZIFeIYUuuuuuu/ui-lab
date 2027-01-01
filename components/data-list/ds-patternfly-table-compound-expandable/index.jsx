import React from "react";
import { useState } from "react";
import { Table, Thead, Tr, Th, Tbody, Td, ExpandableRowContent } from "@patternfly/react-table";
import RhUiCodeIcon from "@patternfly/react-icons/dist/esm/icons/rh-ui-code-icon";
import RhUiBranchFillIcon from "@patternfly/react-icons/dist/esm/icons/rh-ui-branch-fill-icon";
import CubeIcon from "@patternfly/react-icons/dist/esm/icons/cube-icon";
export const TableCompoundExpandable = () => {
  const repositories = [
    { name: "siemur/test-space", branches: 10, prs: 4, workspaces: 4, lastCommit: "20 minutes" },
    { name: "siemur/test-space-2", branches: 3, prs: 4, workspaces: 4, lastCommit: "20 minutes" }
  ];
  const columnNames = {
    name: "Repositories",
    branches: "Branches",
    prs: "Pull requests",
    workspaces: "Workspaces",
    lastCommit: "Last commit"
  };
  const [expandedCells, setExpandedCells] = useState({
    "siemur/test-space": "branches"
    // Default to the first cell of the first row being expanded
  });
  const setCellExpanded = (repo, columnKey, isExpanding = true) => {
    const newExpandedCells = { ...expandedCells };
    if (isExpanding) {
      newExpandedCells[repo.name] = columnKey;
    } else {
      delete newExpandedCells[repo.name];
    }
    setExpandedCells(newExpandedCells);
  };
  const compoundExpandParams = (repo, columnKey, rowIndex, columnIndex) => ({
    isExpanded: expandedCells[repo.name] === columnKey,
    onToggle: () => setCellExpanded(repo, columnKey, expandedCells[repo.name] !== columnKey),
    expandId: "compound-expandable-example",
    rowIndex,
    columnIndex
  });
  return <Table aria-label="Compound expandable table" isExpandable hasAnimations>
      <Thead>
        <Tr>
          <Th>{columnNames.name}</Th>
          <Th>{columnNames.branches}</Th>
          <Th>{columnNames.prs}</Th>
          <Th>{columnNames.workspaces}</Th>
          <Th>{columnNames.lastCommit}</Th>
          <Th screenReaderText="URL" />
        </Tr>
      </Thead>
      {repositories.map((repo, rowIndex) => {
    const expandedCellKey = expandedCells[repo.name];
    const isRowExpanded = !!expandedCellKey;
    return <Tbody key={repo.name} isExpanded={isRowExpanded}>
            <Tr isContentExpanded={isRowExpanded} isControlRow>
              <Td width={25} dataLabel={columnNames.name} component="th">
                <a href="#">{repo.name}</a>
              </Td>
              <Td
      width={10}
      dataLabel={columnNames.branches}
      compoundExpand={compoundExpandParams(repo, "branches", rowIndex, 1)}
    >
                <RhUiBranchFillIcon key="icon" /> {repo.branches}
              </Td>
              <Td
      width={10}
      dataLabel={columnNames.prs}
      compoundExpand={compoundExpandParams(repo, "prs", rowIndex, 2)}
    >
                <RhUiCodeIcon key="icon" /> {repo.prs}
              </Td>
              <Td
      width={10}
      dataLabel={columnNames.workspaces}
      compoundExpand={compoundExpandParams(repo, "workspaces", rowIndex, 3)}
    >
                <CubeIcon key="icon" /> {repo.workspaces}
              </Td>
              <Td width={15} dataLabel={columnNames.lastCommit}>
                {repo.lastCommit}
              </Td>
              <Td width={30}>
                <a href="#">Open in GitHub</a>
              </Td>
            </Tr>
            <Tr isExpanded={columnNames[expandedCellKey] === columnNames.branches}>
              <Td dataLabel={columnNames[expandedCellKey]} colSpan={6}>
                <ExpandableRowContent>
                  <div>Expanded content for {repo.name}: branches goes here!</div>
                </ExpandableRowContent>
              </Td>
            </Tr>
            <Tr isExpanded={columnNames[expandedCellKey] === columnNames.prs}>
              <Td dataLabel={columnNames[expandedCellKey]} colSpan={6}>
                <ExpandableRowContent>
                  <div>Expanded content for {repo.name}: prs goes here!</div>
                </ExpandableRowContent>
              </Td>
            </Tr>
            <Tr isExpanded={columnNames[expandedCellKey] === columnNames.workspaces}>
              <Td dataLabel={columnNames[expandedCellKey]} colSpan={6}>
                <ExpandableRowContent>
                  <div>Expanded content for {repo.name}: workspaces goes here!</div>
                </ExpandableRowContent>
              </Td>
            </Tr>
          </Tbody>;
  })}
    </Table>;
};

export default TableCompoundExpandable;
