import React, { useState } from "react";
import { ConfigProvider, Upload, Button } from "antd";
export default function ProofAttachments({ avoid = false }) {
  const [files, select] = useState([]);
  return (
    <section className="fn-lab">
      <h3>交付附件</h3>
      <p>在本机收集将要复核的文稿。</p>
      <ConfigProvider theme={{ token: { motion: !avoid } }}>
        <Upload
          multiple
          beforeUpload={() => false}
          fileList={files}
          onChange={(e) => select(e.fileList)}
        >
          <Button>添加本地稿件</Button>
        </Upload>
      </ConfigProvider>
      <output>待校对 {files.length} 份</output>
    </section>
  );
}
