import React from "react";
import { useState } from "react";
import { FileUpload } from "@patternfly/react-core/dist/esm/components/FileUpload/FileUpload.js";
import RhUiDocumentFillIcon from "@patternfly/react-icons/dist/esm/icons/rh-ui-document-fill-icon";
export const CustomPreviewFileUpload = () => {
  const [value, setValue] = useState();
  const [filename, setFilename] = useState("");
  const handleFileInputChange = (_, file) => {
    setValue(file);
    setFilename(file.name);
  };
  const handleClear = (_event) => {
    setFilename("");
    setValue(void 0);
  };
  return <FileUpload
    id="customized-preview-file"
    value={value}
    filename={filename}
    filenamePlaceholder="Drag and drop a file or upload one"
    onFileInputChange={handleFileInputChange}
    onClearClick={handleClear}
    hideDefaultPreview
    browseButtonText="Upload"
  >
      {value && <div>
          <RhUiDocumentFillIcon width="2em" height="2em" /> Custom preview here for your {value.size}-byte file named{" "}
          {value.name}
        </div>}
    </FileUpload>;
};

export default CustomPreviewFileUpload;
