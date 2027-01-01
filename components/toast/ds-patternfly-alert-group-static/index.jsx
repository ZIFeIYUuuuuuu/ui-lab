import React from "react";
import { Fragment } from "react";
import { Alert } from "@patternfly/react-core/dist/esm/components/Alert/Alert.js";
import { AlertGroup } from "@patternfly/react-core/dist/esm/components/Alert/AlertGroup.js";
export const AlertGroupStatic = () => <Fragment>
    <AlertGroup>
      <Alert title="Success alert" variant="success" isInline />
      <Alert title="Info alert" variant="info" isInline />
    </AlertGroup>
  </Fragment>;

export default AlertGroupStatic;
