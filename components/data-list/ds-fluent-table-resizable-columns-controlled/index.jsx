import { Table, TableBody, TableCell, TableCellLayout, TableHeader, TableHeaderCell, TableRow, createTableColumn, useTableColumnSizing_unstable, useTableFeatures, useTableSort } from "@fluentui/react-table";
import { useId } from "@fluentui/react-utilities";
import { Avatar } from "@fluentui/react-avatar";
import { Button } from "@fluentui/react-button";
import { Input } from "@fluentui/react-input";
import { Label } from "@fluentui/react-label";
import { Menu, MenuItem, MenuList, MenuPopover, MenuTrigger } from "@fluentui/react-menu";
import { DismissRegular } from "@fluentui/react-icons/svg/dismiss";
import { DocumentRegular } from "@fluentui/react-icons/svg/document";
import { EditRegular } from "@fluentui/react-icons/svg/edit";
import { FolderRegular } from "@fluentui/react-icons/svg/folder";
import { OpenRegular } from "@fluentui/react-icons/svg/open";
import { VideoRegular } from "@fluentui/react-icons/svg/video";
import { DocumentPdfRegular } from "@fluentui/react-icons/svg/document-pdf";
import { PeopleRegular } from "@fluentui/react-icons/svg/people";
import * as React from "react";
const columnNames = {
  file: "File",
  author: "Author",
  lastUpdated: "Last updated",
  lastUpdate: "Last update"
};
const columnsDef = [
  createTableColumn({
    columnId: "file",
    renderHeaderCell: () => <>{columnNames.file}</>,
    renderCell: (item) => <TableCellLayout truncate media={item.file.icon}>
        {item.file.label}
      </TableCellLayout>,
    compare: (a, b) => {
      return a.file.label.localeCompare(b.file.label);
    }
  }),
  createTableColumn({
    columnId: "author",
    renderHeaderCell: () => <>{columnNames.author}</>,
    renderCell: (item) => <TableCellLayout
      truncate
      media={<Avatar name={item.author.label} badge={{ status: item.author.status }} />}
    >
        {item.author.label}
      </TableCellLayout>,
    compare: (a, b) => {
      return a.author.label.localeCompare(b.author.label);
    }
  }),
  createTableColumn({
    columnId: "lastUpdated",
    renderHeaderCell: () => <>{columnNames.lastUpdated}</>,
    renderCell: (item) => <TableCellLayout truncate>{item.lastUpdated.label}</TableCellLayout>,
    compare: (a, b) => {
      return a.lastUpdated.timestamp - b.lastUpdated.timestamp;
    }
  }),
  createTableColumn({
    columnId: "lastUpdate",
    renderHeaderCell: () => <>{columnNames.lastUpdate}</>,
    renderCell: (item) => <TableCellLayout truncate media={item.lastUpdate.icon}>
        {item.lastUpdate.label}
      </TableCellLayout>,
    compare: (a, b) => {
      return a.lastUpdate.label.localeCompare(b.lastUpdate.label);
    }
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
export const ResizableColumnsControlled = () => {
  const [columns, setColumns] = React.useState(columnsDef);
  const [columnSizingOptions, setColumnSizingOptions] = React.useState({
    file: {
      idealWidth: 300,
      minWidth: 190
    },
    author: {
      minWidth: 170,
      defaultWidth: 250
    },
    lastUpdated: {
      minWidth: 120
    },
    lastUpdate: {
      minWidth: 220
    }
  });
  const removeColumn = (index) => {
    setColumns([...columns.slice(0, index), ...columns.slice(index + 1)]);
  };
  const addColumn = () => {
    const currentColumnIds = columns.map(({ columnId }) => columnId);
    const missingColumnIndex = columnsDef.findIndex(({ columnId }) => !currentColumnIds.includes(columnId));
    if (missingColumnIndex !== -1) {
      const missingColumn = columnsDef[missingColumnIndex];
      setColumns((state) => [...state.slice(0, missingColumnIndex), missingColumn, ...state.slice(missingColumnIndex)]);
    }
  };
  const onWidthChange = (e) => {
    let newWidth = parseInt(e.target.value, 10);
    if (Number.isNaN(newWidth)) {
      newWidth = 0;
    }
    setColumnSizingOptions((state) => ({
      ...state,
      file: {
        ...state.file,
        idealWidth: newWidth
      }
    }));
  };
  const onMinWidthChange = (e) => {
    let newMinWidth = parseInt(e.target.value, 10);
    if (Number.isNaN(newMinWidth)) {
      newMinWidth = 0;
    }
    setColumnSizingOptions((state) => ({
      ...state,
      file: {
        ...state.file,
        minWidth: newMinWidth
      }
    }));
  };
  const onColumnResize = React.useCallback(
    (_, {
      columnId,
      width
    }) => {
      setColumnSizingOptions((state) => ({
        ...state,
        [columnId]: {
          ...state[columnId],
          idealWidth: width
        }
      }));
    },
    []
  );
  const {
    getRows,
    sort: { getSortDirection, toggleColumnSort, sort },
    columnSizing_unstable: columnSizing,
    tableRef
  } = useTableFeatures(
    {
      columns,
      items
    },
    [
      useTableColumnSizing_unstable({ columnSizingOptions, onColumnResize }),
      useTableSort({ defaultSortState: { sortColumn: "file", sortDirection: "ascending" } })
    ]
  );
  const headerSortProps = (columnId) => ({
    onClick: (e) => {
      toggleColumnSort(e, columnId);
    },
    sortDirection: getSortDirection(columnId)
  });
  const rows = sort(getRows());
  const inputId = useId("first-column");
  return <>
      <p>
        <Label htmlFor={`${inputId}-width`}>First column width: </Label>
        <Input
    type="number"
    id={`${inputId}-width`}
    onChange={onWidthChange}
    value={columnSizingOptions.file.idealWidth ? columnSizingOptions.file.idealWidth.toString() : ""}
  />
      </p>
      <p>
        <Label htmlFor={`${inputId}-minwidth`}>First column minWidth: </Label>
        <Input
    type="number"
    id={`${inputId}-minwidth`}
    onChange={onMinWidthChange}
    value={columnSizingOptions.file.minWidth ? columnSizingOptions.file.minWidth?.toString() : ""}
  />
      </p>
      <p>
        <Button onClick={addColumn} disabled={columns.length === columnsDef.length}>
          Add removed column
        </Button>
      </p>
      <div style={{ overflowX: "auto" }}>
        <Table sortable aria-label="Table with sort" ref={tableRef} {...columnSizing.getTableProps()}>
          <TableHeader>
            <TableRow>
              {columns.map((column, index) => <Menu openOnContext key={column.columnId}>
                  <MenuTrigger>
                    <TableHeaderCell
    key={column.columnId}
    {...columnSizing.getTableHeaderCellProps(column.columnId)}
    {...headerSortProps(column.columnId)}
  >
                      {column.renderHeaderCell()}
                      <Button
    appearance="transparent"
    aria-label={`Remove ${columnNames[column.columnId]} column`}
    size="small"
    icon={<DismissRegular />}
    style={{ position: "absolute", right: 0 }}
    onClick={() => removeColumn(index)}
  />
                    </TableHeaderCell>
                  </MenuTrigger>
                  <MenuPopover>
                    <MenuList>
                      <MenuItem onClick={columnSizing.enableKeyboardMode(column.columnId)}>
                        Keyboard Column Resizing
                      </MenuItem>
                    </MenuList>
                  </MenuPopover>
                </Menu>)}
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.map(({ item }) => <TableRow key={item.file.label}>
                {columns.map((column) => <TableCell key={column.columnId} {...columnSizing.getTableCellProps(column.columnId)}>
                    {column.renderCell(item)}
                  </TableCell>)}
              </TableRow>)}
          </TableBody>
        </Table>
      </div>
    </>;
};

export default ResizableColumnsControlled;
