import { useState } from 'react'
import PromptBar from './PromptBar.jsx'

function attach() {
  return new Promise(resolve => {
    const picker = document.createElement('input')
    picker.type = 'file'
    picker.multiple = true
    picker.onchange = () => resolve(Array.from(picker.files, file => file.name))
    picker.oncancel = () => resolve([])
    picker.click()
  })
}

export default function Index() {
  const [message, setMessage] = useState('')
  return <div className="composer" onMouseDownCapture={event => {
    if (event.target.closest("button[aria-expanded]")) {
      event.currentTarget.querySelector("textarea").focus({ preventScroll: true })
    }
  }}>
    <style>{`
      .composer { width: min(400px, 100%); position: relative; }
      .composer:has([data-kind]) { align-self: end; }
      @media (max-height: 420px) {
        .composer:has([data-kind]) { zoom: .6; }
      }
    `}</style>
    {message && <output className="absolute bottom-full mb-3 line-clamp-2 w-full break-all text-sm">{message}</output>}
    <PromptBar onAttach={attach} onSend={(text, { model, attachments }) =>
      setMessage([model.name, ...attachments, text].join(' · '))} />
  </div>
}
