import "../../_shared/system-stage.js";
import "@awesome.me/webawesome/dist/styles/webawesome.css";
import "@awesome.me/webawesome/dist/components/number-ticker/number-ticker.js";
import "@awesome.me/webawesome/dist/components/divider/divider.js";
import "@awesome.me/webawesome/dist/components/button/button.js";
{
const container = document.getElementById('number-ticker-decimals');
  const tickers = container.querySelectorAll('wa-number-ticker');

  container.querySelector('wa-button').addEventListener('click', () => tickers.forEach(ticker => ticker.restart()));
}
