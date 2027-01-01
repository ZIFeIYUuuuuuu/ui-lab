import * as React from "react";
import { FolderRegular } from "@fluentui/react-icons/svg/folder";
import { EditRegular } from "@fluentui/react-icons/svg/edit";
import { OpenRegular } from "@fluentui/react-icons/svg/open";
import { DocumentRegular } from "@fluentui/react-icons/svg/document";
import { PeopleRegular } from "@fluentui/react-icons/svg/people";
import { DocumentPdfRegular } from "@fluentui/react-icons/svg/document-pdf";
import { VideoRegular } from "@fluentui/react-icons/svg/video";
import { Avatar } from "@fluentui/react-avatar";
import { DataGridBody, DataGridRow, DataGrid, DataGridHeader, DataGridHeaderCell, DataGridCell, TableCellLayout, createTableColumn } from "@fluentui/react-table";
const items = [
  {
    file: { label: "Meeting notes", icon: <DocumentRegular /> },
    author: { label: "Max Mustermann", status: "available" },
    lastUpdated: { label: "7h ago", timestamp: 1 },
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
    lastUpdated: { label: "Tue at 9:30 AM", timestamp: 3 },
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
    compare: (a, b) => {
      return a.author.label.localeCompare(b.author.label);
    },
    renderHeaderCell: () => {
      return "Author";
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
    columnId: "lastUpdated",
    compare: (a, b) => {
      return a.lastUpdated.timestamp - b.lastUpdated.timestamp;
    },
    renderHeaderCell: () => {
      return "Last updated";
    },
    renderCell: (item) => {
      return item.lastUpdated.label;
    }
  }),
  createTableColumn({
    columnId: "lastUpdate",
    compare: (a, b) => {
      return a.lastUpdate.label.localeCompare(b.lastUpdate.label);
    },
    renderHeaderCell: () => {
      return "Last update";
    },
    renderCell: (item) => {
      return <TableCellLayout media={item.lastUpdate.icon}>{item.lastUpdate.label}</TableCellLayout>;
    }
  })
];
export const SingleSelect = () => {
  const defaultSelectedItems = React.useMemo(() => /* @__PURE__ */ new Set([1]), []);
  return <DataGrid
    items={items}
    columns={columns}
    selectionMode="single"
    defaultSelectedItems={defaultSelectedItems}
    style={{ minWidth: "550px" }}
  >
      <DataGridHeader>
        <DataGridRow>
          {({ renderHeaderCell }) => <DataGridHeaderCell>{renderHeaderCell()}</DataGridHeaderCell>}
        </DataGridRow>
      </DataGridHeader>
      <DataGridBody>
        {({ item, rowId }, index) => <DataGridRow
    key={rowId}
    selectionCell={{
      radioIndicator: {
        "aria-label": "Select row",
        "aria-posinset": index + 1,
        "aria-setsize": items.length
      }
    }}
  >
            {({ renderCell }) => <DataGridCell>{renderCell(item)}</DataGridCell>}
          </DataGridRow>}
      </DataGridBody>
    </DataGrid>;
};

export default SingleSelect;
