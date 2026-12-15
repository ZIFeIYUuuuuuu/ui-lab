import "./font.css";
import css from "./VariableProximity.css?raw";

// Keep all upstream rules and serve Roboto Flex locally.
const style = document.createElement("style");
style.textContent = css.slice(css.indexOf(";") + 1);
document.head.append(style);
