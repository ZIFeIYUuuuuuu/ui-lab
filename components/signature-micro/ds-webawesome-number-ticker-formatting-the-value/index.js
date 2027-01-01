import "../../_shared/system-stage.js";
import "@awesome.me/webawesome/dist/styles/webawesome.css";
import "@awesome.me/webawesome/dist/components/number-ticker/number-ticker.js";
import "@awesome.me/webawesome/dist/components/divider/divider.js";
import "@awesome.me/webawesome/dist/components/button/button.js";
{
const container = document.getElementById('number-ticker-formatter');
  const ticker = container.querySelector('wa-number-ticker');
  const formatter = new Intl.NumberFormat('en', { notation: 'compact', maximumFractionDigits: 1 });

  ticker.valueFormatter = value => formatter.format(value);
  container.querySelector('wa-button').addEventListener('click', () => ticker.restart());
}
