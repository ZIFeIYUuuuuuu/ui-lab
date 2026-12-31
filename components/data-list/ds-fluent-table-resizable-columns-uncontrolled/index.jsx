import * as React from "react";
import { Table, TableBody, TableCell, TableCellLayout, TableHeader, TableHeaderCell, TableRow, createTableColumn, useTableColumnSizing_unstable, useTableFeatures } from "@fluentui/react-table";
import { Avatar } from "@fluentui/react-avatar";
import { Input } from "@fluentui/react-input";
import { useId } from "@fluentui/react-utilities";
import { Menu, MenuItem, MenuList, MenuPopover, MenuTrigger } from "@fluentui/react-menu";
import { DocumentPdfRegular } from "@fluentui/react-icons/svg/document-pdf";
import { DocumentRegular } from "@fluentui/react-icons/svg/document";
import { EditRegular } from "@fluentui/react-icons/svg/edit";
import { FolderRegular } from "@fluentui/react-icons/svg/folder";
import { OpenRegular } from "@fluentui/react-icons/svg/open";
import { PeopleRegular } from "@fluentui/react-icons/svg/people";
import { VideoRegular } from "@fluentui/react-icons/svg/video";
const columnsDef = [
  createTableColumn({
    columnId: "file",
    renderHeaderCell: () => <>File</>
  }),
  createTableColumn({
    columnId: "author",
    renderHeaderCell: () => <>Author</>
  }),
  createTableColumn({
    columnId: "lastUpdated",
    renderHeaderCell: () => <>Last updated</>
  }),
  createTableColumn({
    columnId: "lastUpdate",
    renderHeaderCell: () => <>Last update</>
  })
];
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
export const ResizableColumnsUncontrolled = () => {
  const [columns] = React.useState(columnsDef);
  const [columnSizingOptions] = React.useState({
    file: {
      idealWidth: 300,
      minWidth: 150
    },
    author: {
      minWidth: 110,
      defaultWidth: 250
    },
    lastUpdate: {
      minWidth: 150
    }
  });
  const { getRows, columnSizing_unstable, tableRef } = useTableFeatures(
    {
      columns,
      items
    },
    [useTableColumnSizing_unstable({ columnSizingOptions })]
  );
  const [inputValue, setInputValue] = React.useState("300");
  const onWidthChange = (e) => {
    setInputValue(e.target.value);
    const numeric = parseInt(e.target.value, 10);
    if (!Number.isNaN(numeric)) {
      columnSizing_unstable.setColumnWidth("file", numeric);
    }
  };
  const rows = getRows();
  const inputId = useId("column-width");
  return <>
      <p>
        <label htmlFor={inputId}>First column width: </label>
        <Input type="number" id={inputId} onChange={onWidthChange} value={inputValue ? inputValue.toString() : ""} />
      </p>
      <div style={{ overflowX: "auto" }}>
        <Table sortable aria-label="Table with sort" ref={tableRef} {...columnSizing_unstable.getTableProps()}>
          <TableHeader>
            <TableRow>
              {columns.map((column) => <Menu openOnContext key={column.columnId}>
                  <MenuTrigger>
                    <TableHeaderCell
    key={column.columnId}
    {...columnSizing_unstable.getTableHeaderCellProps(column.columnId)}
  >
                      {column.renderHeaderCell()}
                    </TableHeaderCell>
                  </MenuTrigger>
                  <MenuPopover>
                    <MenuList>
                      <MenuItem onClick={columnSizing_unstable.enableKeyboardMode(column.columnId)}>
                        Keyboard Column Resizing
                      </MenuItem>
                    </MenuList>
                  </MenuPopover>
                </Menu>)}
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.map(({ item }) => <TableRow key={item.file.label}>
                <TableCell {...columnSizing_unstable.getTableCellProps("file")}>
                  <TableCellLayout truncate media={item.file.icon}>
                    {item.file.label}
                  </TableCellLayout>
                </TableCell>
                <TableCell {...columnSizing_unstable.getTableCellProps("author")}>
                  <TableCellLayout
    truncate
    media={<Avatar name={item.author.label} badge={{ status: item.author.status }} />}
  >
                    {item.author.label}
                  </TableCellLayout>
                </TableCell>
                <TableCell {...columnSizing_unstable.getTableCellProps("lastUpdated")}>
                  <TableCellLayout truncate>{item.lastUpdated.label}</TableCellLayout>
                </TableCell>
                <TableCell {...columnSizing_unstable.getTableCellProps("lastUpdate")}>
                  <TableCellLayout truncate media={item.lastUpdate.icon}>
                    {item.lastUpdate.label}
                  </TableCellLayout>
                </TableCell>
              </TableRow>)}
          </TableBody>
        </Table>
      </div>
    </>;
};

export default ResizableColumnsUncontrolled;
