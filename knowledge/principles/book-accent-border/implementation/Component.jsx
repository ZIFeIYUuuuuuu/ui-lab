import React, { useState } from "react";
import { Form, Input, Button, Alert } from "antd";
import "./styles.css";
export default function ProofNumberVerification({ avoid = false }) {
  const [verdict, setVerdict] = useState(null);
  return (
    <section className="fn-lab">
      <Form
        layout="vertical"
        onFinish={({ serial }) => setVerdict("已核对 PR-" + serial)}
        onFinishFailed={() => setVerdict("编号未通过检查")}
        onValuesChange={() => setVerdict(null)}
        style={{
          borderInlineStart:
            (avoid || verdict === "编号未通过检查" ? "5px" : "1px") +
            " solid " +
            (verdict === "编号未通过检查" ? "#aa563d" : "#9aadad"),
          paddingInlineStart: 12,
        }}
      >
        <Form.Item
          name="serial"
          label="PR- 印样编号"
          rules={[
            { required: true, message: "请输入六位数字编号" },
            { pattern: /^\d{6}$/, message: "编号须为六位数字" },
          ]}
        >
          <Input.OTP length={6} aria-label="六位印样编号" />
        </Form.Item>
        <Button htmlType="submit">核对编号</Button>
      </Form>
      {verdict && (
        <Alert
          type={verdict === "编号未通过检查" ? "warning" : "success"}
          title={verdict}
          showIcon
        />
      )}
    </section>
  );
}
