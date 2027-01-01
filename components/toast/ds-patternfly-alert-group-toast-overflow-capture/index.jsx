import React from "react";
import { Fragment, useState } from "react";
import { Alert, AlertVariant } from "@patternfly/react-core/dist/esm/components/Alert/Alert.js";
import { AlertGroup } from "@patternfly/react-core/dist/esm/components/Alert/AlertGroup.js";
import { AlertActionCloseButton } from "@patternfly/react-core/dist/esm/components/Alert/AlertActionCloseButton.js";
import { Flex } from "@patternfly/react-core/dist/esm/layouts/Flex/Flex.js";
import { FlexItem } from "@patternfly/react-core/dist/esm/layouts/Flex/FlexItem.js";
import buttonStyles from "@patternfly/react-styles/css/components/Button/button";
export const AlertGroupToastOverflowCapture = () => {
  const [alerts, setAlerts] = useState([]);
  const [overflowMessage, setOverflowMessage] = useState("");
  const maxDisplayed = 4;
  const getOverflowMessage = (alertsNumber) => {
    const overflow = alertsNumber - maxDisplayed;
    if (overflow > 0) {
      return `View ${overflow} more alerts`;
    }
    return "";
  };
  const addAlert = (title, variant, key) => {
    setAlerts((prevAlerts) => [{ title, variant, key }, ...prevAlerts]);
    setOverflowMessage(getOverflowMessage(alerts.length + 1));
  };
  const removeAlert = (key) => {
    const newAlerts = alerts.filter((alert) => alert.key !== key);
    setAlerts(newAlerts);
    setOverflowMessage(getOverflowMessage(newAlerts.length));
  };
  const btnClasses = [buttonStyles.button, buttonStyles.modifiers.secondary].join(" ");
  const getUniqueId = () => (/* @__PURE__ */ new Date()).getTime();
  const addSuccessAlert = () => {
    addAlert("Toast success alert", "success", getUniqueId());
  };
  const addDangerAlert = () => {
    addAlert("Toast danger alert", "danger", getUniqueId());
  };
  const addInfoAlert = () => {
    addAlert("Toast info alert", "info", getUniqueId());
  };
  const onOverflowClick = () => {
    console.log("Overflow message clicked");
  };
  return <Fragment>
      <Flex gap={{ default: "gapXs" }} style={{ marginBottom: "16px" }}>
        <FlexItem>
          <button onClick={addSuccessAlert} type="button" className={btnClasses}>
            Add toast success alert
          </button>
        </FlexItem>
        <FlexItem>
          <button onClick={addDangerAlert} type="button" className={btnClasses}>
            Add toast danger alert
          </button>
        </FlexItem>
        <FlexItem>
          <button onClick={addInfoAlert} type="button" className={btnClasses}>
            Add toast info alert
          </button>
        </FlexItem>
      </Flex>
      <AlertGroup
    hasAnimations
    isToast
    isLiveRegion
    onOverflowClick={onOverflowClick}
    overflowMessage={overflowMessage}
  >
        {alerts.slice(0, maxDisplayed).map(({ key, variant, title }) => <Alert
    variant={AlertVariant[variant]}
    title={title}
    actionClose={<AlertActionCloseButton
      title={title}
      variantLabel={`${variant} alert`}
      onClose={() => removeAlert(key)}
    />}
    key={key}
  />)}
      </AlertGroup>
    </Fragment>;
};

export default AlertGroupToastOverflowCapture;
