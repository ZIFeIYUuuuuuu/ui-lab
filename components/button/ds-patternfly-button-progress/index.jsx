import React from "react";
import { useState } from "react";
import { Button } from "@patternfly/react-core/dist/esm/components/Button/Button.js";
import { Flex } from "@patternfly/react-core/dist/esm/layouts/Flex/Flex.js";
import RhUiUploadIcon from "@patternfly/react-icons/dist/esm/icons/rh-ui-upload-icon";
export const ButtonProgress = () => {
  const [isPrimaryLoading, setIsPrimaryLoading] = useState(true);
  const [isSecondaryLoading, setIsSecondaryLoading] = useState(true);
  const [isInlineLoading, setIsInlineLoading] = useState(true);
  const [isUploading, setIsUploading] = useState(false);
  const primaryLoadingProps = {};
  primaryLoadingProps.spinnerAriaValueText = "Loading";
  primaryLoadingProps.spinnerAriaLabelledBy = "primary-loading-button";
  primaryLoadingProps.isLoading = isPrimaryLoading;
  const secondaryLoadingProps = {};
  secondaryLoadingProps.spinnerAriaValueText = "Loading";
  secondaryLoadingProps.spinnerAriaLabel = "Content being loaded";
  secondaryLoadingProps.isLoading = isSecondaryLoading;
  const inlineLoadingProps = {};
  inlineLoadingProps.spinnerAriaValueText = "Loading";
  inlineLoadingProps.spinnerAriaLabel = "Content being loaded";
  inlineLoadingProps.isLoading = isInlineLoading;
  const uploadingProps = {};
  uploadingProps.spinnerAriaValueText = "Loading";
  uploadingProps.spinnerAriaLabel = "Uploading data";
  uploadingProps.isLoading = isUploading;
  return <>
      <Flex columnGap={{ default: "columnGapSm" }}>
        <Button
    variant="primary"
    id="primary-loading-button"
    onClick={() => setIsPrimaryLoading(!isPrimaryLoading)}
    {...primaryLoadingProps}
  >
          {isPrimaryLoading ? "Click to stop loading" : "Click to start loading"}
        </Button>
        <Button
    variant="secondary"
    onClick={() => setIsSecondaryLoading(!isSecondaryLoading)}
    {...secondaryLoadingProps}
  >
          {isSecondaryLoading ? "Click to stop loading" : "Click to start loading"}
        </Button>
      </Flex>
      <br />
      <Button
    variant="plain"
    {...!isUploading && { "aria-label": "Upload" }}
    onClick={() => setIsUploading(!isUploading)}
    icon={<RhUiUploadIcon />}
    {...uploadingProps}
  />
      <br />
      <br />
      <Button variant="link" isInline onClick={() => setIsInlineLoading(!isInlineLoading)} {...inlineLoadingProps}>
        {isInlineLoading ? "Pause loading logs" : "Resume loading logs"}
      </Button>
    </>;
};

export default ButtonProgress;
