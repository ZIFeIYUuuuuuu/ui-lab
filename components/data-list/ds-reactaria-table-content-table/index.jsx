import React from "react";
"use client";
import { Table, TableHeader, Column, Row, TableBody, Cell, TableFooter } from "../../_shared/react-aria-starter/Table.jsx";
import { CheckboxGroup } from "../../_shared/react-aria-starter/CheckboxGroup.jsx";
import { Checkbox } from "../../_shared/react-aria-starter/Checkbox.jsx";
import { Button } from "../../_shared/react-aria-starter/Button.jsx";
import { useState } from "react";
const columns = [
  { name: "Title", id: "title", isRowHeader: true },
  { name: "Status", id: "status" },
  { name: "Payment Method", id: "paymentMethod" },
  { name: "Price", id: "price" }
];
const initialRows = [
  { id: 1, title: "Website Design", status: "Paid", paymentMethod: "Credit Card", price: 1200 },
  { id: 2, title: "Logo Creation", status: "Pending", paymentMethod: "PayPal", price: 350 },
  { id: 3, title: "SEO Optimization", status: "Overdue", paymentMethod: "Bank Transfer", price: 800 },
  { id: 4, title: "Social Media Setup", status: "Paid", paymentMethod: "Debit Card", price: 450 },
  { id: 5, title: "Content Writing", status: "Pending", paymentMethod: "Credit Card", price: 600 }
];
function FileTable() {
  let [showColumns, setShowColumns] = useState(["title", "status", "paymentMethod", "price"]);
  let visibleColumns = columns.filter((column) => showColumns.includes(column.id));
  let [rows, setRows] = useState(initialRows);
  let addRow = () => {
    setRows((rows2) => [
      ...rows2,
      { id: rows2.length + 1, title: "New Invoice", status: "Pending", paymentMethod: "Credit Card", price: 250 }
    ]);
  };
  return <div style={{ display: "flex", flexDirection: "column", gap: 8, alignItems: "start", width: "100%" }}>
      <CheckboxGroup aria-label="Show columns" value={showColumns} onChange={setShowColumns} orientation="horizontal">
        <Checkbox value="status">Status</Checkbox>
        <Checkbox value="paymentMethod">Payment Method</Checkbox>
      </CheckboxGroup>
      <Table aria-label="Files" style={{ width: "100%" }}>
        <TableHeader columns={visibleColumns}>
          {(column) => <Column isRowHeader={column.isRowHeader}>
              {column.name}
            </Column>}
        </TableHeader>

        <TableBody items={rows} dependencies={[visibleColumns]}>
          {(item) => <Row columns={visibleColumns}>
              {(column) => <Cell>
                  {column.id === "price" ? item.price.toLocaleString("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }) : item[column.id]}
                </Cell>}
            </Row>}
        </TableBody>
        <TableFooter>
          <Row>
            <Cell colSpan={showColumns.length - 1}>Total</Cell>
            <Cell>{rows.reduce((p, row) => p + row.price, 0).toLocaleString("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 })}</Cell>
          </Row>
        </TableFooter>
      </Table>
      <Button onPress={addRow}>Add row</Button>
    </div>;
}

export default FileTable;
