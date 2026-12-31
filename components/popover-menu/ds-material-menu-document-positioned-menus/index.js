import "../../_shared/system-stage.js";
import "@material/web/button/filled-button.js";
import "@material/web/menu/menu.js";
import "@material/web/menu/menu-item.js";
{
const anchorEl = document.body.querySelector('#usage-document-anchor');
  const menuEl = document.body.querySelector('#usage-document');

  anchorEl.addEventListener('click', () => { menuEl.open = !menuEl.open; });
}
