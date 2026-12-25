export function setupGarland() {
  const button = document.querySelector<HTMLButtonElement>('.garland [data-cord]')
  if (!button) return
  const drop = button.querySelector<HTMLElement>('.cord-drop')!
  const motion = matchMedia('(prefers-reduced-motion: no-preference)')
  let active: number | null = null
  let startX = 0
  let startY = 0
  let dragged = false
  let ignoreClick = false
  let bounce: Animation | undefined

  const toggle = () => {
    button.setAttribute('aria-pressed', String(button.getAttribute('aria-pressed') !== 'true'))
  }
  const release = (distance: number) => {
    active = null
    button.classList.remove('pulling')
    drop.style.removeProperty('--pull')
    if (!motion.matches || !distance) return
    bounce?.cancel()
    // Animate the cord's length so its top stays attached and the ring keeps its shape.
    const rest = drop.offsetHeight
    bounce = drop.animate(
      [
        { height: rest + distance + 'px' },
        { height: rest - 4 + 'px', offset: 0.48 },
        { height: rest + 2 + 'px', offset: 0.75 },
        { height: rest + 'px' },
      ],
      { duration: 380, easing: 'ease-out' },
    )
  }
  const extension = (e: PointerEvent) => Math.min(70, Math.max(0, e.clientY - startY) * 0.78)
  button.hidden = false
  button.onpointerdown = (e) => {
    if (!e.isPrimary || e.button !== 0 || active !== null) return
    bounce?.cancel()
    active = e.pointerId
    startX = e.clientX
    startY = e.clientY
    ignoreClick = dragged = false
    button.setPointerCapture(active)
    button.classList.add('pulling')
  }
  button.onpointermove = (e) => {
    if (e.pointerId !== active) return
    dragged ||= Math.hypot(e.clientX - startX, e.clientY - startY) > 8
    drop.style.setProperty('--pull', extension(e) + 'px')
  }
  button.onpointerup = (e) => {
    if (e.pointerId !== active) return
    // Captured drags can emit a native click after release. Count a pull only once.
    ignoreClick = dragged || Math.abs(e.clientY - startY) > 8
    if (e.clientY - startY >= 14) toggle()
    release(extension(e))
  }
  button.onpointercancel = button.onlostpointercapture = (e) => {
    if (e.pointerId === active) release(extension(e))
  }
  button.onclick = (e) => {
    if (ignoreClick && e.detail) return
    toggle()
    release(10)
  }
}
