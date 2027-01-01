import "../../_shared/system-stage.js";
import "@awesome.me/webawesome/dist/styles/webawesome.css";
import "@awesome.me/webawesome/dist/components/number-ticker/number-ticker.js";
import "@awesome.me/webawesome/dist/components/badge/badge.js";
import "@awesome.me/webawesome/dist/components/divider/divider.js";
import "@awesome.me/webawesome/dist/components/button/button.js";
{
const container = document.getElementById('number-ticker-finish');
  const ticker = container.querySelector('wa-number-ticker');
  const badge = container.querySelector('wa-badge');

  ticker.addEventListener('wa-finish', () => (badge.hidden = false));
  container.querySelector('wa-button').addEventListener('click', () => {
    badge.hidden = true;
    ticker.restart();
  });
}
