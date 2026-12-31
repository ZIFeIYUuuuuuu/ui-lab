import React from "react";
"use client";
import { Virtualizer, TableLayout } from "react-aria-components/Virtualizer";
import { Cell, Column, Row, Table, TableBody, TableHeader } from "../../_shared/react-aria-starter/Table.jsx";
let rows = [];
for (let i = 0; i < 1e3; i++) {
  rows.push({ id: i, foo: `Foo ${i}`, bar: `Bar ${i}`, baz: `Baz ${i}` });
}
export default function Example(){return (<Virtualizer
  layout={TableLayout}
  {...{ rowHeight: 32, headingHeight: 32, padding: 4, gap: 4 }}
>
  <Table
  aria-label="Virtualized Table"
  selectionMode="multiple"
  style={{
    width: "100%",
    height: 300,
    overflow: "auto",
    scrollPaddingTop: 38
  }}
>
    <TableHeader
  style={{
    background: "var(--gray-100)",
    width: "100%",
    height: "100%",
    borderRadius: 8,
    fontWeight: "bold"
  }}
>
      <Column isRowHeader>Foo</Column>
      <Column>Bar</Column>
      <Column>Baz</Column>
    </TableHeader>
    <TableBody items={rows}>
      {(item) => <Row style={{ width: "inherit", height: "inherit" }}>
          <Cell>{item.foo}</Cell>
          <Cell>{item.bar}</Cell>
          <Cell>{item.baz}</Cell>
        </Row>}
    </TableBody>
  </Table>
</Virtualizer>);}
