import React from 'react'
import {createRoot} from 'react-dom/client'
import Component from './index.jsx'
createRoot(document.querySelector('#root')).render(<Component/>)
document.querySelector('#theme').onclick = event => {
 const dark = document.documentElement.dataset.uiTheme !== 'dark'
 document.documentElement.dataset.uiTheme = dark ? 'dark' : 'light'
 event.target.textContent = dark ? '浅色模式' : '深色模式'
}
