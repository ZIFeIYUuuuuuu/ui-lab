import React from "react";
import { Fragment, useState } from "react";
import { Alert, AlertVariant } from "@patternfly/react-core/dist/esm/components/Alert/Alert.js";
import { AlertGroup } from "@patternfly/react-core/dist/esm/components/Alert/AlertGroup.js";
import { AlertActionCloseButton } from "@patternfly/react-core/dist/esm/components/Alert/AlertActionCloseButton.js";
import { Flex } from "@patternfly/react-core/dist/esm/layouts/Flex/Flex.js";
import { FlexItem } from "@patternfly/react-core/dist/esm/layouts/Flex/FlexItem.js";
import buttonStyles from "@patternfly/react-styles/css/components/Button/button";
export const AlertGroupMultipleDynamic = () => {
  const [alerts, setAlerts] = useState([]);
  const addAlerts = (incomingAlerts) => {
    setAlerts((prevAlerts) => [...incomingAlerts, ...prevAlerts]);
  };
  const removeAlert = (key) => {
    setAlerts((prevAlerts) => [...prevAlerts.filter((alert) => alert.key !== key)]);
  };
  const btnClasses = [buttonStyles.button, buttonStyles.modifiers.secondary].join(" ");
  const getUniqueId = () => String.fromCharCode(65 + Math.floor(Math.random() * 26)) + Date.now();
  const addAlertCollection = () => {
    addAlerts([
      { title: "First alert notification.", variant: "success", key: getUniqueId() },
      { title: "Second alert notification.", variant: "warning", key: getUniqueId() },
      { title: "Third alert notification.", variant: "danger", key: getUniqueId() }
    ]);
  };
  return <Fragment>
      <Flex gap={{ default: "gapXs" }}>
        <FlexItem>
          <button onClick={addAlertCollection} type="button" className={btnClasses}>
            Add alert collection
          </button>
        </FlexItem>
      </Flex>
      <AlertGroup hasAnimations isToast isLiveRegion>
        {alerts.map(({ title, variant, key }) => <Alert
    variant={AlertVariant[variant]}
    title={title}
    key={key}
    actionClose={<AlertActionCloseButton
      title={title}
      variantLabel={`${variant} alert`}
      onClose={() => removeAlert(key)}
    />}
  />)}
      </AlertGroup>
    </Fragment>;
};

export default AlertGroupMultipleDynamic;
