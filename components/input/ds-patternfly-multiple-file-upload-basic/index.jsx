import React from "react";
import { useEffect, useState } from "react";
import { MultipleFileUpload } from "@patternfly/react-core/dist/esm/components/MultipleFileUpload/MultipleFileUpload.js";
import { MultipleFileUploadMain } from "@patternfly/react-core/dist/esm/components/MultipleFileUpload/MultipleFileUploadMain.js";
import { MultipleFileUploadStatus } from "@patternfly/react-core/dist/esm/components/MultipleFileUpload/MultipleFileUploadStatus.js";
import { MultipleFileUploadStatusItem } from "@patternfly/react-core/dist/esm/components/MultipleFileUpload/MultipleFileUploadStatusItem.js";
import { Checkbox } from "@patternfly/react-core/dist/esm/components/Checkbox/Checkbox.js";
import { HelperText } from "@patternfly/react-core/dist/esm/components/HelperText/HelperText.js";
import { HelperTextItem } from "@patternfly/react-core/dist/esm/components/HelperText/HelperTextItem.js";
import RhUiUploadIcon from "@patternfly/react-icons/dist/esm/icons/rh-ui-upload-icon";
export const MultipleFileUploadBasic = () => {
  const [isHorizontal, setIsHorizontal] = useState(false);
  const [fileUploadShouldFail, setFileUploadShouldFail] = useState(false);
  const [currentFiles, setCurrentFiles] = useState([]);
  const [readFileData, setReadFileData] = useState([]);
  const [showStatus, setShowStatus] = useState(false);
  const [statusIcon, setStatusIcon] = useState("inProgress");
  if (!showStatus && currentFiles.length > 0) {
    setShowStatus(true);
  }
  useEffect(() => {
    if (readFileData.length < currentFiles.length) {
      setStatusIcon("inProgress");
    } else if (readFileData.every((file) => file.loadResult === "success")) {
      setStatusIcon("success");
    } else {
      setStatusIcon("danger");
    }
  }, [readFileData, currentFiles]);
  const removeFiles = (namesOfFilesToRemove) => {
    const newCurrentFiles = currentFiles.filter(
      (currentFile) => !namesOfFilesToRemove.some((fileName) => fileName === currentFile.name)
    );
    setCurrentFiles(newCurrentFiles);
    const newReadFiles = readFileData.filter(
      (readFile) => !namesOfFilesToRemove.some((fileName) => fileName === readFile.fileName)
    );
    setReadFileData(newReadFiles);
  };
  const updateCurrentFiles = (files) => {
    if (fileUploadShouldFail) {
      const corruptedFiles = files.map((file) => ({ ...file, lastModified: "foo" }));
      setCurrentFiles((prevFiles) => [...prevFiles, ...corruptedFiles]);
    } else {
      setCurrentFiles((prevFiles) => [...prevFiles, ...files]);
    }
  };
  const handleFileDrop = (_event, droppedFiles) => {
    const currentFileNames = currentFiles.map((file) => file.name);
    const reUploads = droppedFiles.filter((droppedFile) => currentFileNames.includes(droppedFile.name));
    Promise.resolve().then(() => removeFiles(reUploads.map((file) => file.name))).then(() => updateCurrentFiles(droppedFiles));
  };
  const handleReadSuccess = (data, file) => {
    setReadFileData((prevReadFiles) => [...prevReadFiles, { data, fileName: file.name, loadResult: "success" }]);
  };
  const handleReadFail = (error, file) => {
    setReadFileData((prevReadFiles) => [
      ...prevReadFiles,
      { loadError: error, fileName: file.name, loadResult: "danger" }
    ]);
  };
  const createHelperText = (file, fileIndex) => {
    const fileResult = readFileData.find((readFile) => readFile.fileName === file.name);
    if (fileResult?.loadError) {
      return <HelperText id={`multiple-file-upload-basic-example-help-text-${fileIndex}`} isLiveRegion>
          <HelperTextItem variant="error">{fileResult.loadError.toString()}</HelperTextItem>
        </HelperText>;
    }
  };
  const successfullyReadFileCount = readFileData.filter((fileData) => fileData.loadResult === "success").length;
  return <>
      <MultipleFileUpload
    onFileDrop={handleFileDrop}
    dropzoneProps={{
      accept: {
        "image/jpeg": [".jpg", ".jpeg"],
        "application/msword": [".doc"],
        "application/pdf": [".pdf"],
        "image/png": [".png"]
      }
    }}
    isHorizontal={isHorizontal}
  >
        <MultipleFileUploadMain
    titleIcon={<RhUiUploadIcon />}
    titleText="Drag and drop files here"
    titleTextSeparator="or"
    infoText="Accepted file types: JPEG, Doc, PDF, PNG"
  />
        {showStatus && <MultipleFileUploadStatus
    statusToggleText={`${successfullyReadFileCount} of ${currentFiles.length} files uploaded`}
    statusToggleIcon={statusIcon}
    aria-label="Current uploads"
  >
            {currentFiles.map((file, index) => <MultipleFileUploadStatusItem
    file={file}
    key={file.name}
    onClearClick={() => removeFiles([file.name])}
    onReadSuccess={handleReadSuccess}
    onReadFail={handleReadFail}
    progressHelperText={createHelperText(file, index)}
    progressAriaDescribedBy={`multiple-file-upload-basic-example-help-text-${index}`}
  />)}
          </MultipleFileUploadStatus>}
      </MultipleFileUpload>
      <Checkbox
    id="horizontal-checkbox"
    label="Show as horizontal"
    isChecked={isHorizontal}
    onChange={() => setIsHorizontal(!isHorizontal)}
  />
      <Checkbox
    id="upload-should-fail-checkbox"
    label="Demonstrate error reporting by forcing uploads to fail"
    isChecked={fileUploadShouldFail}
    onChange={() => setFileUploadShouldFail(!fileUploadShouldFail)}
  />
    </>;
};

export default MultipleFileUploadBasic;
