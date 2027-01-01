import "../../_shared/system-stage.js";
import "../../_shared/public-services/nhs/components.css";
import { initAll } from "nhsuk-frontend";

document.body.classList.add("js-enabled","nhsuk-frontend-supported");
const region=document.getElementById("specimen");
region.addEventListener("submit",event=>event.preventDefault());
initAll();
