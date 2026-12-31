import * as React from "react";
import { FolderRegular } from "@fluentui/react-icons/svg/folder";
import { EditRegular } from "@fluentui/react-icons/svg/edit";
import { OpenRegular } from "@fluentui/react-icons/svg/open";
import { DocumentRegular } from "@fluentui/react-icons/svg/document";
import { PeopleRegular } from "@fluentui/react-icons/svg/people";
import { DocumentPdfRegular } from "@fluentui/react-icons/svg/document-pdf";
import { VideoRegular } from "@fluentui/react-icons/svg/video";
import { Avatar } from "@fluentui/react-avatar";
import { useArrowNavigationGroup } from "@fluentui/react-tabster";
import { TableBody, TableCell, TableRow, Table, TableHeader, TableHeaderCell, TableSelectionCell, TableCellLayout, useTableFeatures, useTableSelection, useTableSort, createTableColumn } from "@fluentui/react-table";
const items = [
  {
    file: { label: "Meeting notes", icon: <DocumentRegular /> },
    author: { label: "Max Mustermann", status: "available" },
    lastUpdated: { label: "7h ago", timestamp: 3 },
    lastUpdate: {
      label: "You edited this",
      icon: <EditRegular />
    }
  },
  {
    file: { label: "Thursday presentation", icon: <FolderRegular /> },
    author: { label: "Erika Mustermann", status: "busy" },
    lastUpdated: { label: "Yesterday at 1:45 PM", timestamp: 2 },
    lastUpdate: {
      label: "You recently opened this",
      icon: <OpenRegular />
    }
  },
  {
    file: { label: "Training recording", icon: <VideoRegular /> },
    author: { label: "John Doe", status: "away" },
    lastUpdated: { label: "Yesterday at 1:45 PM", timestamp: 2 },
    lastUpdate: {
      label: "You recently opened this",
      icon: <OpenRegular />
    }
  },
  {
    file: { label: "Purchase order", icon: <DocumentPdfRegular /> },
    author: { label: "Jane Doe", status: "offline" },
    lastUpdated: { label: "Tue at 9:30 AM", timestamp: 1 },
    lastUpdate: {
      label: "You shared this in a Teams chat",
      icon: <PeopleRegular />
    }
  }
];
const columns = [
  createTableColumn({
    columnId: "file",
    compare: (a, b) => {
      return a.file.label.localeCompare(b.file.label);
    }
  }),
  createTableColumn({
    columnId: "author",
    compare: (a, b) => {
      return a.author.label.localeCompare(b.author.label);
    }
  }),
  createTableColumn({
    columnId: "lastUpdated",
    compare: (a, b) => {
      return a.lastUpdated.timestamp - b.lastUpdated.timestamp;
    }
  }),
  createTableColumn({
    columnId: "lastUpdate",
    compare: (a, b) => {
      return a.lastUpdate.label.localeCompare(b.lastUpdate.label);
    }
  })
];
export const Memoization = () => {
  const {
    getRows,
    selection: { allRowsSelected, someRowsSelected, toggleAllRows, toggleRow, isRowSelected },
    sort: { getSortDirection, toggleColumnSort, sort }
  } = useTableFeatures(
    {
      columns,
      items
    },
    [
      useTableSelection({
        selectionMode: "multiselect",
        defaultSelectedItems: /* @__PURE__ */ new Set([0, 1])
      }),
      useTableSort({ defaultSortState: { sortColumn: "file", sortDirection: "ascending" } })
    ]
  );
  const rows = sort(
    getRows((row) => {
      const selected = isRowSelected(row.rowId);
      return {
        ...row,
        selected,
        appearance: selected ? "brand" : "none"
      };
    })
  );
  const headerSortProps = (columnId) => ({
    onClick: (e) => {
      toggleColumnSort(e, columnId);
    },
    sortDirection: getSortDirection(columnId)
  });
  const keyboardNavAttr = useArrowNavigationGroup({ axis: "grid" });
  return <Table
    {...keyboardNavAttr}
    role="grid"
    sortable
    aria-label="DataGrid implementation with Table primitives"
    style={{ minWidth: "550px" }}
  >
      <TableHeader>
        <TableRow>
          <TableSelectionCell
    checked={allRowsSelected ? true : someRowsSelected ? "mixed" : false}
    aria-checked={allRowsSelected ? true : someRowsSelected ? "mixed" : false}
    role="checkbox"
    onClick={toggleAllRows}
    checkboxIndicator={{ "aria-label": "Select all rows " }}
  />
          <TableHeaderCell {...headerSortProps("file")}>File</TableHeaderCell>
          <TableHeaderCell {...headerSortProps("author")}>Author</TableHeaderCell>
          <TableHeaderCell {...headerSortProps("lastUpdated")}>Last updated</TableHeaderCell>
          <TableHeaderCell {...headerSortProps("lastUpdate")}>Last update</TableHeaderCell>
        </TableRow>
      </TableHeader>
      <TableBody>
        {rows.map(({ item, selected, appearance, rowId }) => <TableSelectableRowMemoized
    key={rowId}
    rowId={rowId}
    toggleRow={toggleRow}
    item={item}
    selected={selected}
    appearance={appearance}
  />)}
      </TableBody>
    </Table>;
};
const TableSelectableRow = (props) => {
  const { item, selected, appearance, rowId, toggleRow } = props;
  const onClick = React.useCallback((e) => toggleRow(e, rowId), [toggleRow, rowId]);
  const onKeyDown = React.useCallback(
    (e) => {
      if (e.key === " ") {
        e.preventDefault();
        toggleRow(e, rowId);
      }
    },
    [toggleRow, rowId]
  );
  return <TableRow
    key={item.file.label}
    onClick={onClick}
    onKeyDown={onKeyDown}
    aria-selected={selected}
    appearance={appearance}
  >
      <TableSelectionCell
    role="gridcell"
    aria-selected={selected}
    checked={selected}
    checkboxIndicator={{ "aria-label": "Select row" }}
  />
      <TableCell tabIndex={0} role="gridcell" aria-selected={selected}>
        <TableCellLayout media={item.file.icon}>{item.file.label}</TableCellLayout>
      </TableCell>
      <TableCell tabIndex={0} role="gridcell">
        <TableCellLayout
    media={<Avatar aria-label={item.author.label} name={item.author.label} badge={{ status: item.author.status }} />}
  >
          {item.author.label}
        </TableCellLayout>
      </TableCell>
      <TableCell tabIndex={0} role="gridcell">
        {item.lastUpdated.label}
      </TableCell>
      <TableCell tabIndex={0} role="gridcell">
        <TableCellLayout media={item.lastUpdate.icon}>{item.lastUpdate.label}</TableCellLayout>
      </TableCell>
    </TableRow>;
};
const TableSelectableRowMemoized = React.memo(TableSelectableRow);

export default Memoization;
