import React from "react";
"use client";
import { Table, TableHeader, Column, Row, TableBody, Cell } from "../../_shared/react-aria-starter/Table.jsx";
import { ResizableTableContainer } from "react-aria-components/Table";
const rows = [
  { id: 1, name: "2022 Roadmap Proposal Revision 012822 Copy (2)", date: "November 27, 2022 at 4:56PM", size: "214 KB" },
  { id: 2, name: "Budget", date: "January 27, 2021 at 1:56AM", size: "14 MB" },
  { id: 3, name: "Welcome Email Template", date: "July 24, 2022 at 2:48 PM", size: "20 KB" },
  { id: 4, name: "Job Posting_8301", date: "May 30, 2025", size: "139 KB" }
];
export default function Example(){return (<ResizableTableContainer>
  <Table aria-label="Table with resizable columns">
    <TableHeader>

      <Column id="file" isRowHeader allowsResizing maxWidth={500}>File Name</Column>
      <Column id="size" allowsResizing defaultWidth={80}>Size</Column>
      <Column id="date" minWidth={100}>Date Modified</Column>

    </TableHeader>
    <TableBody items={rows}>
      {(item) => <Row>
          <Cell>{item.name}</Cell>
          <Cell>{item.size}</Cell>
          <Cell>{item.date}</Cell>
        </Row>}
    </TableBody>
  </Table>
</ResizableTableContainer>);}
