import React from "react";
import { useState } from "react";
import { FileUpload } from "@patternfly/react-core/dist/esm/components/FileUpload/FileUpload.js";
export const SimpleTextFileUpload = () => {
  const [value, setValue] = useState("");
  const [filename, setFilename] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const handleFileInputChange = (_, file) => {
    setFilename(file.name);
  };
  const handleTextChange = (_event, value2) => {
    setValue(value2);
  };
  const handleDataChange = (_event, value2) => {
    setValue(value2);
  };
  const handleClear = (_event) => {
    setFilename("");
    setValue("");
  };
  const handleFileReadStarted = (_event, _fileHandle) => {
    setIsLoading(true);
  };
  const handleFileReadFinished = (_event, _fileHandle) => {
    setIsLoading(false);
  };
  return <FileUpload
    id="text-file-simple"
    type="text"
    value={value}
    filename={filename}
    filenamePlaceholder="Drag and drop a file or upload one"
    onFileInputChange={handleFileInputChange}
    onDataChange={handleDataChange}
    onTextChange={handleTextChange}
    onReadStarted={handleFileReadStarted}
    onReadFinished={handleFileReadFinished}
    onClearClick={handleClear}
    isLoading={isLoading}
    allowEditingUploadedText={false}
    browseButtonText="Upload"
  />;
};

export default SimpleTextFileUpload;
