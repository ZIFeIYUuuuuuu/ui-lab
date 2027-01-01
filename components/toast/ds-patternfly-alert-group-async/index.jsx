import React from "react";
import { Fragment, useState } from "react";
import { Alert, AlertVariant } from "@patternfly/react-core/dist/esm/components/Alert/Alert.js";
import { AlertGroup } from "@patternfly/react-core/dist/esm/components/Alert/AlertGroup.js";
import { AlertActionCloseButton } from "@patternfly/react-core/dist/esm/components/Alert/AlertActionCloseButton.js";
import { InputGroup } from "@patternfly/react-core/dist/esm/components/InputGroup/InputGroup.js";
import { InputGroupItem } from "@patternfly/react-core/dist/esm/components/InputGroup/InputGroupItem.js";
import { useInterval } from "@patternfly/react-core/dist/esm/helpers/useInterval.js";
import buttonStyles from "@patternfly/react-styles/css/components/Button/button";
export const AlertGroupAsync = () => {
  const [alerts, setAlerts] = useState([]);
  const [isRunning, setIsRunning] = useState(false);
  const btnClasses = [buttonStyles.button, buttonStyles.modifiers.secondary].join(" ");
  const getUniqueId = () => (/* @__PURE__ */ new Date()).getTime();
  const addAlert = () => {
    setAlerts((prevAlerts) => [
      {
        title: `Async notification ${prevAlerts.length + 1} was added to the queue.`,
        variant: "danger",
        key: getUniqueId()
      },
      ...prevAlerts
    ]);
  };
  const removeAlert = (key) => {
    setAlerts((prevAlerts) => [...prevAlerts.filter((alert) => alert.key !== key)]);
  };
  const startAsyncAlerts = () => {
    setIsRunning(true);
  };
  const stopAsyncAlerts = () => {
    setIsRunning(false);
  };
  useInterval(addAlert, isRunning ? 4500 : null);
  return <Fragment>
      <InputGroup style={{ marginBottom: "16px" }}>
        <InputGroupItem>
          <button onClick={startAsyncAlerts} type="button" className={btnClasses}>
            Start async alerts
          </button>
        </InputGroupItem>
        <InputGroupItem>
          <button onClick={stopAsyncAlerts} type="button" className={btnClasses}>
            Stop async alerts
          </button>
        </InputGroupItem>
      </InputGroup>
      <AlertGroup hasAnimations isToast isLiveRegion aria-live="assertive">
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

export default AlertGroupAsync;
