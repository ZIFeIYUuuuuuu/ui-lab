import React from "react";
import { useState } from "react";
import { FileUpload, DropzoneErrorCode } from "@patternfly/react-core/dist/esm/components/FileUpload/FileUpload.js";
import { FileUploadHelperText } from "@patternfly/react-core/dist/esm/components/FileUpload/FileUploadHelperText.js";
import { Form } from "@patternfly/react-core/dist/esm/components/Form/Form.js";
import { FormGroup } from "@patternfly/react-core/dist/esm/components/Form/FormGroup.js";
import { HelperText } from "@patternfly/react-core/dist/esm/components/HelperText/HelperText.js";
import { HelperTextItem } from "@patternfly/react-core/dist/esm/components/HelperText/HelperTextItem.js";
export const TextFileUploadWithRestrictions = () => {
  const [value, setValue] = useState("");
  const [filename, setFilename] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isRejected, setIsRejected] = useState(false);
  const [message, setMessage] = useState("Must be a CSV file no larger than 1 KB");
  const handleFileInputChange = (_, file) => {
    setFilename(file.name);
  };
  const handleTextChange = (_event, value2) => {
    setValue(value2);
  };
  const handleDataChange = (_event, value2) => {
    setValue(value2);
  };
  const reset = () => {
    setFilename("");
    setValue("");
  };
  const handleClear = (_event) => {
    reset();
    setIsRejected(false);
  };
  const handleFileRejected = () => {
    reset();
    setIsRejected(true);
  };
  const handleFileAccepted = () => {
    setIsRejected(false);
  };
  const handleFileReadStarted = (_event, _fileHandle) => {
    setIsLoading(true);
  };
  const handleFileReadFinished = (_event, _fileHandle) => {
    setIsLoading(false);
  };
  return <Form>
      <FormGroup fieldId="text-file-with-restrictions-example">
        <FileUpload
    id="text-file-with-restrictions-example"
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
    dropzoneProps={{
      accept: { "text/csv": [".csv"] },
      maxSize: 1024,
      onDropRejected: (rejections) => {
        const error = rejections[0].errors[0];
        if (error.code === DropzoneErrorCode.FileTooLarge) {
          setMessage("File is too big");
        } else if (error.code === DropzoneErrorCode.FileInvalidType) {
          setMessage("File is not a CSV file");
        }
        handleFileRejected();
      },
      onDropAccepted: handleFileAccepted
    }}
    validated={isRejected ? "error" : "default"}
    browseButtonText="Upload"
    browseButtonAriaDescribedby="restricted-file-example-helpText"
  >
          <FileUploadHelperText>
            <HelperText isLiveRegion>
              <HelperTextItem id="restricted-file-example-helpText" variant={isRejected ? "error" : "default"}>
                {isRejected ? message : "Upload a CSV file"}
              </HelperTextItem>
            </HelperText>
          </FileUploadHelperText>
        </FileUpload>
      </FormGroup>
    </Form>;
};

export default TextFileUploadWithRestrictions;
