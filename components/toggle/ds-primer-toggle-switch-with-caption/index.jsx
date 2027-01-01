import styles from "./ToggleSwitch.features.stories.module.css";
import { ToggleSwitch } from "@primer/react";
import React from "react";

const Example = () => <div className={styles.Row}>
    <div className={styles.ColGrow}>
      <span className={styles.SwitchLabel} id="switchLabel">
        Notifications
      </span>
      <span className={styles.SwitchCaption} id="switchCaption">
        Notifications will be delivered via email and the GitHub notification center
      </span>
    </div>
    <ToggleSwitch aria-labelledby="switchLabel" aria-describedby="switchCaption" />
  </div>;
export default Example;
