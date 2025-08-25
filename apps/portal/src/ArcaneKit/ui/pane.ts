import { Pane } from 'tweakpane'

export type MountPaneOptions = {
  top?: number
  right?: number
  zIndex?: number
  handleText?: string
  setup?: (pane: Pane) => void
}

export function mountDraggablePane(options: MountPaneOptions = {}) {
  const { top = 16, right = 30, zIndex = 9999, handleText = 'drag', setup } = options

  // Wrapper with drag handle
  const wrapper = document.createElement('div')
  wrapper.style.position = 'fixed'
  wrapper.style.top = `${top}px`
  wrapper.style.right = `${right}px`
  wrapper.style.zIndex = `${zIndex}`
  wrapper.style.pointerEvents = 'auto'

  const handle = document.createElement('div')
  handle.style.height = '18px'
  handle.style.lineHeight = '18px'
  handle.style.fontSize = '11px'
  handle.style.padding = '0 6px'
  handle.style.background = 'rgba(0,0,0,0.4)'
  handle.style.color = '#fff'
  handle.style.borderTopLeftRadius = '4px'
  handle.style.borderTopRightRadius = '4px'
  handle.style.cursor = 'move'
  handle.style.userSelect = 'none'
  handle.textContent = handleText

  const container = document.createElement('div')
  wrapper.appendChild(handle)
  wrapper.appendChild(container)
  document.body.appendChild(wrapper)

  // Drag logic
  let dragging = false
  let startX = 0, startY = 0
  let startRight = right, startTop = top
  const onMouseDown = (e: MouseEvent) => {
    dragging = true
    startX = e.clientX
    startY = e.clientY
    startRight = parseInt(wrapper.style.right || String(right), 10)
    startTop = parseInt(wrapper.style.top || String(top), 10)
    e.preventDefault()
  }
  const onMouseMove = (e: MouseEvent) => {
    if (!dragging) return
    const dx = e.clientX - startX
    const dy = e.clientY - startY
    // When anchored to the right, moving mouse right should decrease the CSS 'right' distance
    wrapper.style.right = `${startRight - dx}px`
    wrapper.style.top = `${startTop + dy}px`
  }
  const onMouseUp = () => {
    dragging = false
  }
  handle.addEventListener('mousedown', onMouseDown)
  window.addEventListener('mousemove', onMouseMove)
  window.addEventListener('mouseup', onMouseUp)

  // Create pane
  const pane = new Pane({ container })
  if (setup) setup(pane)

  const dispose = () => {
    pane.dispose()
    handle.removeEventListener('mousedown', onMouseDown)
    window.removeEventListener('mousemove', onMouseMove)
    window.removeEventListener('mouseup', onMouseUp)
    if (wrapper.parentNode) wrapper.parentNode.removeChild(wrapper)
  }

  return { pane, dispose }
}
