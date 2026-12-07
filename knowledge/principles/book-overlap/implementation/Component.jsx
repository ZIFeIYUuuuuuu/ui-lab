import React, { useState } from "react";
import { FilePond, registerPlugin } from "react-filepond";
import FilePondPluginImagePreview from "filepond-plugin-image-preview";
import "filepond/dist/filepond.min.css";
import "filepond-plugin-image-preview/dist/filepond-plugin-image-preview.css";
import "./styles.css";

registerPlugin(FilePondPluginImagePreview);
export default function CoverDropBoundary({ avoid = false }) {
  const [files, setFiles] = useState([]);
  return (
    <section className="fn-lab" aria-label="跨界封面投放区">
      <div
        style={{
          background: "linear-gradient(to bottom,#c5dbcd 0 62px,#fff 62px)",
          padding: avoid ? "72px 12px 10px" : "20px 12px 10px",
        }}
      >
        <FilePond
          files={files}
          onupdatefiles={setFiles}
          allowMultiple={false}
          allowProcess={false}
          instantUpload={false}
          credits={false}
          allowBrowse
          allowDrop
          allowPaste
          allowImagePreview
          imagePreviewHeight={120}
          labelIdle='拖入本地封面，或 <span class="filepond--label-action">选择图片</span>'
          labelButtonRemoveItem="移除封面"
          beforeAddFile={(item) => item.fileType.startsWith("image/")}
        />
      </div>
      <output aria-live="polite">{files[0]?.filename ?? "等待封面图片"}</output>
    </section>
  );
}
