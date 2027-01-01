import React from "react";
import { Table, DataTable } from "@primer/react/experimental";

const paginationData = [
  { id: 100, name: "standalone/before", visibility: "Unassigned" },
  {
    groupId: "public",
    label: "Public",
    rows: Array.from({ length: 12 }, (_, index) => ({
      id: index,
      name: `public/repository-${index + 1}`,
      visibility: "Public"
    }))
  },
  {
    groupId: "internal",
    label: "Internal",
    rows: Array.from({ length: 3 }, (_, index) => ({
      id: index + 12,
      name: `internal/repository-${index + 1}`,
      visibility: "Internal"
    }))
  },
  { id: 101, name: "standalone/after", visibility: "Unassigned" }
];
function getPageData(source, pageRows) {
  return source.flatMap((item) => {
    if ("rows" in item) {
      const rows = item.rows.filter((row) => pageRows.has(row.id));
      return rows.length > 0 ? [{ ...item, rows }] : [];
    }
    return pageRows.has(item.id) ? [item] : [];
  });
}

const Example = () => {
  const titleId = React.useId();
  const [pageIndex, setPageIndex] = React.useState(0);
  const [selectedRows, setSelectedRows] = React.useState(() => /* @__PURE__ */ new Set());
  const pageSize = 10;
  const allRows = paginationData.flatMap((item) => "rows" in item ? item.rows : [item]);
  const pageRows = new Set(allRows.slice(pageIndex * pageSize, (pageIndex + 1) * pageSize).map((row) => row.id));
  const data2 = getPageData(paginationData, pageRows);
  return <Table.Container>
      <Table.Title as="h2" id={titleId}>
        Selectable paginated repositories
      </Table.Title>
      <DataTable
    aria-labelledby={titleId}
    data={data2}
    columns={[
      { header: "Name", field: "name", rowHeader: true },
      { header: "Visibility", field: "visibility" }
    ]}
    rowSelection
    selectedRows={selectedRows}
    onSelectionChange={({ selectedRows: selectedRows2 }) => setSelectedRows(selectedRows2)}
  />
      <Table.Pagination
    aria-label="Pagination for selectable repositories"
    pageSize={pageSize}
    totalCount={allRows.length}
    onChange={({ pageIndex: pageIndex2 }) => {
      setPageIndex(pageIndex2);
      setSelectedRows(/* @__PURE__ */ new Set());
    }}
  />
    </Table.Container>;
};
export default Example;
