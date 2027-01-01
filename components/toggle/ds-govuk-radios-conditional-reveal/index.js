import "../../_shared/system-stage.js";
import "../../_shared/public-services/govuk/components.css";
import { initAll } from "govuk-frontend";

document.body.classList.add("js-enabled","govuk-frontend-supported");
const region=document.getElementById("specimen");
region.addEventListener("submit",event=>event.preventDefault());
initAll();
