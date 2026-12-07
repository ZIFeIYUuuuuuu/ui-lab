import React, { useState } from "react";
import { InputNumber, Table } from "antd";
import "./styles.css";

const invoices = [
  { id: "deposit", name: "订金", amount: 1024 },
  { id: "credit", name: "退差额", amount: -25.6 },
  { id: "balance", name: "尾款", amount: 89.5 },
];

export default function NumericLedger({ avoid = false }) {
  const [received, setReceived] = useState({});
  const numericAlign = avoid ? "left" : "right";
  const columns = [
    { title: "项目", dataIndex: "name", key: "name" },
    {
      title: "应收（元）",
      dataIndex: "amount",
      key: "amount",
      align: numericAlign,
      sorter: (a, b) => a.amount - b.amount,
      render: (amount) => amount.toFixed(2),
    },
    {
      title: "核对差额",
      key: "difference",
      align: numericAlign,
      render: (_, row) =>
        received[row.id] == null
          ? "待录入"
          : (received[row.id] - row.amount).toFixed(2),
    },
  ];
  return (
    <section className="fn-lab" aria-label="印件收款对账">
      <Table
        rowKey="id"
        pagination={false}
        size="small"
        columns={columns}
        dataSource={invoices}
        style={{ fontVariantNumeric: avoid ? "normal" : "tabular-nums" }}
        expandable={{
          defaultExpandedRowKeys: ["deposit"],
          expandedRowRender: (row) => (
            <label>
              录入{row.name}实收（元）{" "}
              <InputNumber
                aria-label={row.name + "实收"}
                step={0.01}
                precision={2}
                value={received[row.id] ?? null}
                onChange={(value) =>
                  setReceived((previous) => ({ ...previous, [row.id]: value }))
                }
              />
            </label>
          ),
        }}
      />
      <output>
        已核对 {Object.values(received).filter((v) => v != null).length} 笔
      </output>
    </section>
  );
}
