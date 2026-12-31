import * as React from "react";
import { FolderRegular } from "@fluentui/react-icons/svg/folder";
import { EditRegular } from "@fluentui/react-icons/svg/edit";
import { OpenRegular } from "@fluentui/react-icons/svg/open";
import { DocumentRegular } from "@fluentui/react-icons/svg/document";
import { PeopleRegular } from "@fluentui/react-icons/svg/people";
import { DocumentPdfRegular } from "@fluentui/react-icons/svg/document-pdf";
import { VideoRegular } from "@fluentui/react-icons/svg/video";
import { Avatar } from "@fluentui/react-avatar";
import { TableBody, TableCell, TableRow, Table, TableHeader, TableHeaderCell, TableSelectionCell, useTableFeatures, useTableSelection, TableCellLayout, createTableColumn } from "@fluentui/react-table";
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
    columnId: "file"
  }),
  createTableColumn({
    columnId: "author"
  }),
  createTableColumn({
    columnId: "lastUpdated"
  }),
  createTableColumn({
    columnId: "lastUpdate"
  })
];
export const SingleSelectControlled = () => {
  const [selectedRows, setSelectedRows] = React.useState(() => /* @__PURE__ */ new Set([1]));
  const {
    getRows,
    selection: { toggleRow, isRowSelected }
  } = useTableFeatures(
    {
      columns,
      items
    },
    [
      useTableSelection({
        selectionMode: "single",
        selectedItems: selectedRows,
        onSelectionChange: (e, data) => setSelectedRows(data.selectedItems)
      })
    ]
  );
  const rows = getRows((row) => {
    const selected = isRowSelected(row.rowId);
    return {
      ...row,
      onClick: (e) => toggleRow(e, row.rowId),
      onKeyDown: (e) => {
        if (e.key === " ") {
          e.preventDefault();
          toggleRow(e, row.rowId);
        }
      },
      selected,
      appearance: selected ? "brand" : "none"
    };
  });
  return <Table aria-label="Table with controlled single selection" style={{ minWidth: "550px" }}>
      <TableHeader>
        <TableRow>
          <TableSelectionCell type="radio" invisible />
          <TableHeaderCell>File</TableHeaderCell>
          <TableHeaderCell>Author</TableHeaderCell>
          <TableHeaderCell>Last updated</TableHeaderCell>
          <TableHeaderCell>Last update</TableHeaderCell>
        </TableRow>
      </TableHeader>
      <TableBody>
        {rows.map(({ item, selected, onClick, onKeyDown, appearance }, index) => <TableRow
    key={item.file.label}
    onClick={onClick}
    onKeyDown={onKeyDown}
    aria-selected={selected}
    appearance={appearance}
  >
            <TableSelectionCell
    checked={selected}
    type="radio"
    radioIndicator={{
      "aria-label": "Select row",
      "aria-posinset": index + 1,
      "aria-setsize": rows.length
    }}
  />
            <TableCell>
              <TableCellLayout media={item.file.icon}>{item.file.label}</TableCellLayout>
            </TableCell>
            <TableCell>
              <TableCellLayout
    media={<Avatar
      aria-label={item.author.label}
      name={item.author.label}
      badge={{ status: item.author.status }}
    />}
  >
                {item.author.label}
              </TableCellLayout>
            </TableCell>
            <TableCell>{item.lastUpdated.label}</TableCell>
            <TableCell>
              <TableCellLayout media={item.lastUpdate.icon}>{item.lastUpdate.label}</TableCellLayout>
            </TableCell>
          </TableRow>)}
      </TableBody>
    </Table>;
};

export default SingleSelectControlled;
