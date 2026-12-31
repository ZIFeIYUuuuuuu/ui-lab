import React from "react";
import { FolderRegular } from "@fluentui/react-icons/svg/folder";
import { EditRegular } from "@fluentui/react-icons/svg/edit";
import { MoreHorizontalRegular } from "@fluentui/react-icons/svg/more-horizontal";
import { OpenRegular } from "@fluentui/react-icons/svg/open";
import { DocumentRegular } from "@fluentui/react-icons/svg/document";
import { DocumentPdfRegular } from "@fluentui/react-icons/svg/document-pdf";
import { VideoRegular } from "@fluentui/react-icons/svg/video";
import { DeleteRegular } from "@fluentui/react-icons/svg/delete";
import { Avatar } from "@fluentui/react-avatar";
import { DataGridBody, DataGridRow, DataGrid, DataGridHeader, DataGridHeaderCell, DataGridCell, TableCellLayout, createTableColumn } from "@fluentui/react-table";
import { Button } from "@fluentui/react-button";
import { Menu, MenuTrigger, MenuList, MenuItem, MenuPopover } from "@fluentui/react-menu";
const items = [
  {
    file: { label: "Meeting notes", icon: <DocumentRegular /> },
    author: { label: "Max Mustermann", status: "available" },
    lastUpdated: { label: "7h ago", timestamp: 1 }
  },
  {
    file: { label: "Thursday presentation", icon: <FolderRegular /> },
    author: { label: "Erika Mustermann", status: "busy" },
    lastUpdated: { label: "Yesterday at 1:45 PM", timestamp: 2 }
  },
  {
    file: { label: "Training recording", icon: <VideoRegular /> },
    author: { label: "John Doe", status: "away" },
    lastUpdated: { label: "Yesterday at 1:45 PM", timestamp: 2 }
  },
  {
    file: { label: "Purchase order", icon: <DocumentPdfRegular /> },
    author: { label: "Jane Doe", status: "offline" },
    lastUpdated: { label: "Tue at 9:30 AM", timestamp: 3 }
  }
];
const columns = [
  createTableColumn({
    columnId: "file",
    compare: (a, b) => {
      return a.file.label.localeCompare(b.file.label);
    },
    renderHeaderCell: () => {
      return "File";
    },
    renderCell: (item) => {
      return <TableCellLayout media={item.file.icon}>{item.file.label}</TableCellLayout>;
    }
  }),
  createTableColumn({
    columnId: "author",
    renderHeaderCell: () => {
      return <>
          Author
          <Button appearance="transparent" aria-label="Edit" icon={<EditRegular />} />
          <Menu positioning={{ autoSize: true }}>
            <MenuTrigger disableButtonEnhancement>
              <Button appearance="transparent" icon={<MoreHorizontalRegular />} aria-label="More options" />
            </MenuTrigger>

            <MenuPopover>
              <MenuList>
                <MenuItem>Delete column</MenuItem>
                <MenuItem>Create new author</MenuItem>
              </MenuList>
            </MenuPopover>
          </Menu>
        </>;
    },
    renderCell: (item) => {
      return <TableCellLayout
        media={<Avatar aria-label={item.author.label} name={item.author.label} badge={{ status: item.author.status }} />}
      >
          {item.author.label}
        </TableCellLayout>;
    }
  }),
  createTableColumn({
    columnId: "singleAction",
    renderHeaderCell: () => {
      return "Single action";
    },
    renderCell: () => {
      return <Button icon={<OpenRegular />}>Open</Button>;
    }
  }),
  createTableColumn({
    columnId: "actions",
    renderHeaderCell: () => {
      return "Actions";
    },
    renderCell: () => {
      return <>
          <Button aria-label="Edit" icon={<EditRegular />} />
          <Button aria-label="Delete" icon={<DeleteRegular />} />
        </>;
    }
  })
];
const getCellFocusMode = (columnId) => {
  switch (columnId) {
    case "singleAction":
      return "none";
    case "actions":
      return "group";
    default:
      return "cell";
  }
};
export const FocusableElementsInCells = () => {
  return <DataGrid
    items={items}
    columns={columns}
    sortable
    selectionMode="multiselect"
    getRowId={(item) => item.file.label}
    onSelectionChange={(e, data) => console.log(data)}
    style={{ minWidth: "550px" }}
  >
      <DataGridHeader>
        <DataGridRow selectionCell={{ checkboxIndicator: { "aria-label": "Select all rows" } }}>
          {({ columnId, renderHeaderCell }) => <DataGridHeaderCell focusMode={columnId === "author" ? "group" : void 0}>
              {renderHeaderCell()}
            </DataGridHeaderCell>}
        </DataGridRow>
      </DataGridHeader>
      <DataGridBody>
        {({ item, rowId }) => <DataGridRow key={rowId} selectionCell={{ checkboxIndicator: { "aria-label": "Select row" } }}>
            {({ renderCell, columnId }) => <DataGridCell focusMode={getCellFocusMode(columnId)}>{renderCell(item)}</DataGridCell>}
          </DataGridRow>}
      </DataGridBody>
    </DataGrid>;
};

export default FocusableElementsInCells;
