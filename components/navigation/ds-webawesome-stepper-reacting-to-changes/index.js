import "../../_shared/system-stage.js";
import "@awesome.me/webawesome/dist/styles/webawesome.css";
import "@awesome.me/webawesome/dist/components/stepper/stepper.js";
import "@awesome.me/webawesome/dist/components/step/step.js";
import "@awesome.me/webawesome/dist/components/divider/divider.js";
import "@awesome.me/webawesome/dist/components/button/button.js";
{
const stepperEvents = document.getElementById('stepper-events');
  const stepperEventsOutput = document.getElementById('stepper-events-output');

  stepperEvents.addEventListener('wa-step-change', event => {
    const { name, step, previousStep } = event.detail;
    const steps = [...stepperEvents.querySelectorAll('wa-step')];

    if (previousStep) {
      if (steps.indexOf(step) > steps.indexOf(previousStep)) {
        // Advancing: the step just left behind is done.
        previousStep.completed = true;
      } else {
        // Going back: the step being revisited is back in progress, not done.
        step.completed = false;
      }
    }

    stepperEventsOutput.textContent = name;
  });
}
