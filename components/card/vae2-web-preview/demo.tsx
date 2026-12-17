import React from "react";
import { WebPreview, WebPreviewNavigation, WebPreviewBody } from "./index";

export default function Demo() {
  return (
    <WebPreview className="h-52">
      <WebPreviewNavigation>Local preview</WebPreviewNavigation>
      <WebPreviewBody
        title="Preview"
        srcDoc="<body style='font:16px system-ui;padding:16px'>
      <details>
      <summary>Page details</summary>Rendered inside an iframe.</details>
      </body>"
      />
    </WebPreview>
  );
}
