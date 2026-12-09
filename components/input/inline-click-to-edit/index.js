export function mount(root) {
  const status = root.querySelector('small')
  let timer
  for (const field of root.querySelectorAll('input')) {
    let original
    function edit() {
      if (!field.readOnly) return
      original = field.value
      field.readOnly = false
      field.select()
      status.textContent = ''
    }
    function finish(save) {
      if (field.readOnly) return
      field.readOnly = true
      if (!save) field.value = original
      if (save && original !== field.value) {
        status.textContent = '已保存'
        clearTimeout(timer)
        timer = setTimeout(() => status.textContent = '',1400)
      }
    }
    field.onclick = edit
    field.onblur = () => finish(true)
    field.onkeydown = event => {
      if (event.isComposing) return
      if (event.key === 'Enter') field.readOnly ? edit() : finish(true)
      if (event.key === 'Escape') finish(false)
    }
  }
}
