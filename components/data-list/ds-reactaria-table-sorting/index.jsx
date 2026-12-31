import React from "react";
"use client";
import { Table, TableHeader, Column, TableBody, Row, Cell } from "../../_shared/react-aria-starter/Table.jsx";
import { useState } from "react";
const rows = [
  { id: 1, name: "Charizard", type: "Fire, Flying", level: 67 },
  { id: 2, name: "Blastoise", type: "Water", level: 56 },
  { id: 3, name: "Venusaur", type: "Grass, Poison", level: 83 },
  { id: 4, name: "Pikachu", type: "Electric", level: 100 }
];
function SortableTable() {
  let [sortDescriptor, setSortDescriptor] = useState({
    column: "name",
    direction: "ascending"
  });
  let sortedRows = rows;
  if (sortDescriptor) {
    sortedRows = rows.toSorted((a, b) => {
      let first = a[sortDescriptor.column];
      let second = b[sortDescriptor.column];
      let cmp = first < second ? -1 : 1;
      if (sortDescriptor.direction === "descending") {
        cmp = -cmp;
      }
      return cmp;
    });
  }
  return <Table
    aria-label="Favorite pokemon"
    sortDescriptor={sortDescriptor}
    onSortChange={setSortDescriptor}
  >
      <TableHeader>
        <Column id="name" isRowHeader allowsSorting>Name</Column>
        <Column id="type" allowsSorting>Type</Column>
        <Column id="level" allowsSorting>Level</Column>
      </TableHeader>
      <TableBody items={sortedRows}>
        {(item) => <Row>
            <Cell>{item.name}</Cell>
            <Cell>{item.type}</Cell>
            <Cell>{item.level}</Cell>
          </Row>}
      </TableBody>
    </Table>;
}

export default SortableTable;
