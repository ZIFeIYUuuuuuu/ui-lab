import React from "react";
import { Fragment, useState } from "react";
import { Button } from "@patternfly/react-core/dist/esm/components/Button/Button.js";
import { OverflowMenu } from "@patternfly/react-core/dist/esm/components/OverflowMenu/OverflowMenu.js";
import { OverflowMenuControl } from "@patternfly/react-core/dist/esm/components/OverflowMenu/OverflowMenuControl.js";
import { OverflowMenuContent } from "@patternfly/react-core/dist/esm/components/OverflowMenu/OverflowMenuContent.js";
import { OverflowMenuGroup } from "@patternfly/react-core/dist/esm/components/OverflowMenu/OverflowMenuGroup.js";
import { OverflowMenuItem } from "@patternfly/react-core/dist/esm/components/OverflowMenu/OverflowMenuItem.js";
import { OverflowMenuDropdownItem } from "@patternfly/react-core/dist/esm/components/OverflowMenu/OverflowMenuDropdownItem.js";
import { MenuToggle } from "@patternfly/react-core/dist/esm/components/MenuToggle/MenuToggle.js";
import { Dropdown } from "@patternfly/react-core/dist/esm/components/Dropdown/Dropdown.js";
import { DropdownList } from "@patternfly/react-core/dist/esm/components/Dropdown/DropdownList.js";
import { Table, Thead, Tr, Th, Tbody, Td } from "@patternfly/react-table";
import RhUiEllipsisVerticalFillIcon from "@patternfly/react-icons/dist/esm/icons/rh-ui-ellipsis-vertical-fill-icon";
export const TableActions = () => {
  const repositories = [
    { name: "one", branches: "two", prs: "a", workspaces: "four", lastCommit: "five", isMenuOpen: false },
    { name: "a", branches: "two", prs: "k", workspaces: "four", lastCommit: "five", isMenuOpen: false },
    { name: "p", branches: "two", prs: "b", workspaces: "four", lastCommit: "five", isMenuOpen: false },
    { name: "4", branches: "2", prs: "b", workspaces: "four", lastCommit: "five", isMenuOpen: false },
    { name: "5", branches: "2", prs: "b", workspaces: "four", lastCommit: "five", isMenuOpen: false }
  ];
  const [repos, setRepos] = useState(repositories);
  const columnNames = {
    name: "Repositories",
    branches: "Branches",
    prs: "Pull requests",
    workspaces: "Workspaces",
    lastCommit: "Last commit"
  };
  const dropdownItems = [
    <OverflowMenuDropdownItem itemId={0} key="item1" isShared>
      Primary
    </OverflowMenuDropdownItem>,
    <OverflowMenuDropdownItem itemId={1} key="item2" isShared>
      Secondary
    </OverflowMenuDropdownItem>,
    <OverflowMenuDropdownItem itemId={2} key="item3" isShared>
      Tertiary
    </OverflowMenuDropdownItem>
  ];
  return <Fragment>
      <Table aria-label="Actions table">
        <Thead>
          <Tr>
            <Th>{columnNames.name}</Th>
            <Th>{columnNames.branches}</Th>
            <Th>{columnNames.prs}</Th>
            <Th>{columnNames.workspaces}</Th>
            <Th>{columnNames.lastCommit}</Th>
            <Th screenReaderText="Actions" />
          </Tr>
        </Thead>
        <Tbody>
          {repos.map((repo) => <Tr key={repo.name}>
              <Td dataLabel={columnNames.name}>{repo.name}</Td>
              <Td dataLabel={columnNames.branches}>{repo.branches}</Td>
              <Td dataLabel={columnNames.prs}>{repo.prs}</Td>
              <Td dataLabel={columnNames.workspaces}>{repo.workspaces}</Td>
              <Td dataLabel={columnNames.lastCommit}>{repo.lastCommit}</Td>
              <Td isActionCell>
                <OverflowMenu breakpoint="lg">
                  <OverflowMenuContent>
                    <OverflowMenuGroup groupType="button">
                      <OverflowMenuItem>
                        <Button variant="primary">Primary</Button>
                      </OverflowMenuItem>
                      <OverflowMenuItem>
                        <Button variant="secondary">Secondary</Button>
                      </OverflowMenuItem>
                      <OverflowMenuItem>
                        <Button variant="tertiary">Tertiary</Button>
                      </OverflowMenuItem>
                    </OverflowMenuGroup>
                  </OverflowMenuContent>
                  <OverflowMenuControl>
                    <Dropdown
    onSelect={() => setRepos(repos.map((r) => r.name !== repo.name ? r : { ...r, isMenuOpen: !r.isMenuOpen }))}
    toggle={(toggleRef) => <MenuToggle
      ref={toggleRef}
      variant="plain"
      aria-label="Table actions overflow menu"
      onClick={() => setRepos(repos.map((r) => r.name !== repo.name ? r : { ...r, isMenuOpen: !r.isMenuOpen }))}
      isExpanded={repo.isMenuOpen}
      icon={<RhUiEllipsisVerticalFillIcon />}
    />}
    isOpen={repo.isMenuOpen}
    onOpenChange={(isOpen) => setRepos(repos.map((r) => r.name !== repo.name ? r : { ...r, isMenuOpen: isOpen }))}
  >
                      <DropdownList>{dropdownItems}</DropdownList>
                    </Dropdown>
                  </OverflowMenuControl>
                </OverflowMenu>
              </Td>
            </Tr>)}
        </Tbody>
      </Table>
    </Fragment>;
};

export default TableActions;
