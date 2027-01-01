import "../../_shared/system-stage.js";
import "@material/web/button/filled-button.js";
import "@material/web/menu/menu.js";
import "@material/web/menu/sub-menu.js";
import "@material/web/menu/menu-item.js";
import "@material/web/icon/icon.js";
{
const anchorEl = document.body.querySelector('#usage-submenu-anchor');
  const menuEl = document.body.querySelector('#usage-submenu');

  anchorEl.addEventListener('click', () => { menuEl.open = !menuEl.open; });
}
