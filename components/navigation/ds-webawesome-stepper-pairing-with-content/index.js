import "../../_shared/system-stage.js";
import "@awesome.me/webawesome/dist/styles/webawesome.css";
import "@awesome.me/webawesome/dist/components/stepper/stepper.js";
import "@awesome.me/webawesome/dist/components/step/step.js";
import "@awesome.me/webawesome/dist/components/divider/divider.js";
import "@awesome.me/webawesome/dist/components/button/button.js";
{
const stepperContent = document.getElementById('stepper-content');
  const stepperContentPanels = stepperContent.parentElement.querySelectorAll('[data-step]');

  stepperContent.addEventListener('wa-step-change', event => {
    stepperContentPanels.forEach(panel => {
      panel.hidden = panel.dataset.step !== event.detail.name;
    });
  });
}
