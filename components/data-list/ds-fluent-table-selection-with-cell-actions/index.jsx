import * as React from "react";
import { FolderRegular } from "@fluentui/react-icons/svg/folder";
import { EditRegular, EditFilled } from "@fluentui/react-icons/svg/edit";
import { OpenRegular } from "@fluentui/react-icons/svg/open";
import { DocumentRegular } from "@fluentui/react-icons/svg/document";
import { PeopleRegular } from "@fluentui/react-icons/svg/people";
import { DocumentPdfRegular } from "@fluentui/react-icons/svg/document-pdf";
import { VideoRegular } from "@fluentui/react-icons/svg/video";
import { MoreHorizontalFilled, MoreHorizontalRegular } from "@fluentui/react-icons/svg/more-horizontal";
import { bundleIcon } from "@fluentui/react-icons/utils";
import { Avatar } from "@fluentui/react-avatar";
import { Button } from "@fluentui/react-button";
import { TableBody, TableCell, TableRow, Table, TableHeader, TableHeaderCell, TableSelectionCell, TableCellLayout, useTableFeatures, useTableSelection, createTableColumn, TableCellActions } from "@fluentui/react-table";
const EditIcon = bundleIcon(EditFilled, EditRegular);
const MoreHorizontalIcon = bundleIcon(MoreHorizontalFilled, MoreHorizontalRegular);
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
export const SelectionWithCellActions = () => {
  const {
    getRows,
    selection: { allRowsSelected, someRowsSelected, toggleAllRows, toggleRow, isRowSelected }
  } = useTableFeatures(
    {
      columns,
      items
    },
    [
      useTableSelection({
        selectionMode: "multiselect",
        defaultSelectedItems: /* @__PURE__ */ new Set([0, 1])
      })
    ]
  );
  const rows = getRows((row) => {
    const selected = isRowSelected(row.rowId);
    return {
      ...row,
      onClick: (e) => !e.defaultPrevented && toggleRow(e, row.rowId),
      onKeyDown: (e) => {
        if (e.key === " " && !e.defaultPrevented) {
          e.preventDefault();
          toggleRow(e, row.rowId);
        }
      },
      selected,
      appearance: selected ? "brand" : "none"
    };
  });
  const toggleAllKeydown = React.useCallback(
    (e) => {
      if (e.key === " ") {
        toggleAllRows(e);
        e.preventDefault();
      }
    },
    [toggleAllRows]
  );
  const onClickCellActions = (e) => e.preventDefault();
  const onKeyDownCellActions = (e) => e.key === " " && e.preventDefault();
  return <Table aria-label="Table with multiselect" style={{ minWidth: "550px" }}>
      <TableHeader>
        <TableRow>
          <TableSelectionCell
    checked={allRowsSelected ? true : someRowsSelected ? "mixed" : false}
    onClick={toggleAllRows}
    onKeyDown={toggleAllKeydown}
    checkboxIndicator={{ "aria-label": "Select all rows " }}
  />
          <TableHeaderCell>File</TableHeaderCell>
          <TableHeaderCell>Author</TableHeaderCell>
          <TableHeaderCell>Last updated</TableHeaderCell>
          <TableHeaderCell>Last update</TableHeaderCell>
        </TableRow>
      </TableHeader>
      <TableBody>
        {rows.map(({ item, selected, onClick, onKeyDown, appearance }) => <TableRow
    key={item.file.label}
    onClick={onClick}
    onKeyDown={onKeyDown}
    aria-selected={selected}
    appearance={appearance}
  >
            <TableSelectionCell checked={selected} checkboxIndicator={{ "aria-label": "Select row" }} />
            <TableCell>
              <TableCellLayout media={item.file.icon}>{item.file.label}</TableCellLayout>
              <TableCellActions onClick={onClickCellActions} onKeyDown={onKeyDownCellActions}>
                <Button icon={<EditIcon />} appearance="subtle" aria-label="Edit" />
                <Button icon={<MoreHorizontalIcon />} appearance="subtle" aria-label="More actions" />
              </TableCellActions>
            </TableCell>
            <TableCell>
              <TableCellLayout media={<Avatar aria-label={item.author.label} badge={{ status: item.author.status }} />}>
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

export default SelectionWithCellActions;
