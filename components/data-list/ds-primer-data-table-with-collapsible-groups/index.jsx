import React from "react";
import { Table, DataTable } from "@primer/react/experimental";
import { Button } from "@primer/react";

const Example = () => {
    const titleId = React.useId();
    const [expandedGroups, setExpandedGroups] = React.useState(() => /* @__PURE__ */ new Set(["public"]));
    return <Table.Container>
        <Table.Title as="h2" id={titleId}>
          Repositories
        </Table.Title>
        <Table.Actions>
          <Button onClick={() => setExpandedGroups(/* @__PURE__ */ new Set())}>Collapse all groups</Button>
          <Button onClick={() => setExpandedGroups(/* @__PURE__ */ new Set(["public"]))}>Expand all groups</Button>
        </Table.Actions>
        <DataTable
      aria-labelledby={titleId}
      data={[
        { id: "github", name: "github/github", visibility: "Internal" },
        {
          groupId: "public",
          label: "Public",
          rows: [
            { id: "react", name: "primer/react", visibility: "Public" },
            { id: "css", name: "primer/css", visibility: "Public" }
          ]
        }
      ]}
      columns={[
        { header: "Repository", field: "name", rowHeader: true },
        { header: "Visibility", field: "visibility" }
      ]}
      collapsibleGroups
      expandedGroups={expandedGroups}
      onExpandedGroupsChange={({ expandedGroups: expandedGroups2 }) => setExpandedGroups(expandedGroups2)}
      rowSelection
      defaultSelectedRows={/* @__PURE__ */ new Set(["react"])}
    />
      </Table.Container>;
  };
export default Example;
