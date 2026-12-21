const menu = document.querySelector('button')
menu.onclick = () => menu.ariaPressed = String(menu.ariaPressed !== 'true')
