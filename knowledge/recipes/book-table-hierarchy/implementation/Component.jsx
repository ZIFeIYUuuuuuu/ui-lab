import React, { useState } from "react";
import {
  Table,
  TableHeader,
  Column,
  TableBody,
  Row,
  Cell,
} from "react-aria-components";
import "./styles.css";

export default function InventoryHierarchy({ avoid = false }) {
  const [sort, setSort] = useState({ column: "count", direction: "ascending" }),
    [selected, setSelected] = useState(new Set());
  const stock = [
    { name: "铜版纸", count: 150, unit: "张" },
    { name: "封面", count: 35, unit: "份" },
    { name: "印刷装订", count: 240, unit: "册" },
  ];
  const rows = [...stock].sort(
    (a, b) =>
      (sort.column === "name"
        ? a.name.localeCompare(b.name)
        : a.count - b.count) * (sort.direction === "ascending" ? 1 : -1),
  );
  return (
    <section className="fn-lab">
      <Table
        aria-label="印刷库存"
        selectionMode="single"
        selectionBehavior="replace"
        selectedKeys={selected}
        onSelectionChange={setSelected}
        sortDescriptor={sort}
        onSortChange={setSort}
      >
        <TableHeader>
          <Column id="name" isRowHeader allowsSorting>
            名称
          </Column>
          <Column id="count" allowsSorting>
            数量
          </Column>
        </TableHeader>
        <TableBody>
          {rows.map((r) => (
            <Row key={r.name} id={r.name}>
              <Cell>{r.name}</Cell>
              <Cell
                style={{
                  textAlign: avoid ? "left" : "right",
                  fontWeight: avoid ? 400 : 650,
                }}
              >
                {r.count} <small>{r.unit}</small>
              </Cell>
            </Row>
          ))}
        </TableBody>
      </Table>
      <output>当前记录 · {[...selected][0] || "未选择"}</output>
    </section>
  );
}
