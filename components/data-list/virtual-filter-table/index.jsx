import React, { useState, useRef } from "react";
import {
  useReactTable,
  getCoreRowModel,
  getSortedRowModel,
  getFilteredRowModel,
} from "@tanstack/react-table";
import { useVirtualizer } from "@tanstack/react-virtual";
const states = ["待校", "审阅", "定稿"];
const catalog = Array.from({ length: 1000 }, (_, i) => ({
  id: String(i + 1).padStart(4, "0"),
  title:
    ["城市手记", "山野来信", "人物侧写", "现场观察"][i % 4] + " · " + (i + 1),
  status: states[i % 3],
}));
const columns = ["id", "title", "status"].map((accessorKey, i) => ({
  accessorKey,
  header: ["编号", "稿件", "状态"][i],
  filterFn: "equalsString",
}));
export default function VirtualFilterTable({ data = catalog }) {
  const [globalFilter, search] = useState(""),
    [sorting, sort] = useState([]),
    [status, filter] = useState("");
  const ref = useRef(null);
  const columnFilters = React.useMemo(() => status ? [{ id: "status", value: status }] : [], [status]);
  const table = useReactTable({
    data,
    columns,
    state: {
      sorting,
      globalFilter,
      columnFilters,
    },
    onSortingChange: sort,
    enableSortingRemoval: false,
    getCoreRowModel: getCoreRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getSortedRowModel: getSortedRowModel(),
  });
  const rows = table.getRowModel().rows,
    v = useVirtualizer({
      count: rows.length,
      getScrollElement: () => ref.current,
      estimateSize: () => 30,
      overscan: 3,
    });
  return (
    <section className="virtual-filter-table">
      <h2>
        稿件目录 <small aria-live="polite">{rows.length} 篇</small>
      </h2>
      <div className="filters">
        <input
          aria-label="搜索稿件"
          placeholder="搜索标题或编号"
          value={globalFilter}
          onChange={(e) => {
            ref.current.scrollTop = 0;
            search(e.target.value);
          }}
        />
        <select
          aria-label="状态筛选"
          value={status}
          onChange={(e) => {
            ref.current.scrollTop = 0;
            filter(e.target.value);
          }}
        >
          <option value="">全部状态</option>
          {states.map((s) => (
            <option key={s}>{s}</option>
          ))}
        </select>
      </div>
      <div role="table" aria-label="稿件目录" aria-rowcount={rows.length + 1}>
        <div role="row" className="grid">
          {table.getAllColumns().map((c) => (
            <div
              key={c.id}
              role="columnheader"
              aria-sort={
                { asc: "ascending", desc: "descending" }[c.getIsSorted()] ||
                "none"
              }
            >
              <button onClick={c.getToggleSortingHandler()}>
                {c.columnDef.header}{" "}
                {{ asc: "↑", desc: "↓" }[c.getIsSorted()] || "↕"}
              </button>
            </div>
          ))}
        </div>
        <div ref={ref} tabIndex={0} style={{ height: 108, overflowY: "auto" }}>
          <div style={{ height: v.getTotalSize(), position: "relative" }}>
            {v.getVirtualItems().map((item) => (
              <div
                role="row"
                aria-rowindex={item.index + 2}
                className="grid record"
                key={rows[item.index].id}
                style={{ transform: `translateY(${item.start}px)` }}
              >
                {rows[item.index].getVisibleCells().map((c) => (
                  <span role="cell" key={c.id}>
                    {c.getValue()}
                  </span>
                ))}
              </div>
            ))}
          </div>
          {!rows.length && "没有匹配的稿件"}
        </div>
      </div>
    </section>
  );
}
