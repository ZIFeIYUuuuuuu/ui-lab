import React from "react";
import { Fragment, useState } from "react";
import { Alert, AlertVariant } from "@patternfly/react-core/dist/esm/components/Alert/Alert.js";
import { AlertGroup } from "@patternfly/react-core/dist/esm/components/Alert/AlertGroup.js";
import { AlertActionCloseButton } from "@patternfly/react-core/dist/esm/components/Alert/AlertActionCloseButton.js";
import { Flex } from "@patternfly/react-core/dist/esm/layouts/Flex/Flex.js";
import { FlexItem } from "@patternfly/react-core/dist/esm/layouts/Flex/FlexItem.js";
import buttonStyles from "@patternfly/react-styles/css/components/Button/button";
export const AlertGroupToast = () => {
  const [alerts, setAlerts] = useState([]);
  const addAlert = (title, variant, key) => {
    setAlerts((prevAlerts) => [{ title, variant, key }, ...prevAlerts]);
  };
  const removeAlert = (key) => {
    setAlerts((prevAlerts) => [...prevAlerts.filter((alert) => alert.key !== key)]);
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
  return <Fragment>
      <Flex gap={{ default: "gapXs" }}>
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
      <AlertGroup hasAnimations isToast isLiveRegion>
        {alerts.map(({ key, variant, title }) => <Alert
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

export default AlertGroupToast;
