import React from "react";
import { Table, DataTable } from "@primer/react/experimental";
import { Button } from "@primer/react";

const Example = () => {
  const repositories = [
    { id: 1, name: "primer/react", visibility: "Public" },
    { id: 2, name: "primer/css", visibility: "Public" },
    { id: 3, name: "github/github", visibility: "Internal" }
  ];
  const titleId = React.useId();
  const [rows, setRows] = React.useState(repositories);
  const [selectedRows, setSelectedRows] = React.useState(() => /* @__PURE__ */ new Set([1]));
  const resetButtonRef = React.useRef(null);
  return <Table.Container>
      <Table.Title id={titleId}>Repositories</Table.Title>
      <Table.Actions>
        <Button
    ref={resetButtonRef}
    onClick={() => {
      setRows(repositories);
      setSelectedRows(/* @__PURE__ */ new Set());
    }}
  >
          Reset repositories
        </Button>
      </Table.Actions>
      <DataTable
    aria-labelledby={titleId}
    data={[
      ...rows.filter((row) => row.visibility === "Internal"),
      { groupId: "public", label: "Public", rows: rows.filter((row) => row.visibility === "Public") }
    ]}
    columns={[
      { header: "Repository", field: "name", rowHeader: true, sortBy: "alphanumeric" },
      { header: "Visibility", field: "visibility" }
    ]}
    rowSelection
    selectedRows={selectedRows}
    onSelectionChange={({ selectedRows: next }) => setSelectedRows(next)}
    bulkActionsReturnFocusRef={rows.length === 0 ? resetButtonRef : void 0}
    collapsibleGroups
    renderBulkActions={({ selectedRows: effectiveIds, clearSelection }) => <>
            <Button
      size="small"
      onClick={() => {
        setRows(
          (current) => current.map((row) => effectiveIds.has(row.id) ? { ...row, visibility: "Internal" } : row)
        );
        clearSelection();
      }}
    >
              Make internal
            </Button>
            <Button
      size="small"
      variant="danger"
      onClick={() => {
        setRows((current) => current.filter((row) => !effectiveIds.has(row.id)));
        clearSelection();
      }}
    >
              Delete selected
            </Button>
          </>}
  />
    </Table.Container>;
};
export default Example;
