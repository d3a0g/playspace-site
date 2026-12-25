// Fall behind the controls. Offscreen and paused states schedule no new frames.
export function setupSnow(hero: HTMLElement, motion: MediaQueryList) {
  const canvas = hero.querySelector<HTMLCanvasElement>('.snowfall')
  const toggle = hero.querySelector<HTMLButtonElement>('[data-snow]')
  const ctx = canvas?.getContext('2d')
  if (!canvas || !toggle || !ctx) return

  const flakes = Array.from({ length: 155 }, () => ({
    x: Math.random(),
    y: Math.random(),
    depth: Math.random() ** 2,
    offset: Math.random() * Math.PI * 2,
  }))
  let active = motion.matches
  let visible = false
  let frame = 0
  let last = 0
  let count = 0
  const resize = () => {
    canvas.width = Math.max(1, Math.min(1920, canvas.clientWidth))
    canvas.height = Math.max(1, Math.round(canvas.width * canvas.clientHeight / Math.max(1, canvas.clientWidth)))
    count = Math.min(flakes.length, Math.ceil(canvas.width / 10))
  }
  const draw = (now: number) => {
    frame = requestAnimationFrame(draw)
    if (now - last < 40) return
    const dt = Math.min(now - last, 80) / 1000
    last = now
    const { width, height } = canvas
    ctx.clearRect(0, 0, width, height)
    ctx.fillStyle = '#eef8ff'
    for (let i = 0; i < count; i++) {
      const flake = flakes[i]
      const z = flake.depth
      flake.y = (flake.y + dt * (14 + 31 * z) / height) % 1
      const drift = 5 + 13 * Math.sin(flake.offset + now / 1850)
      flake.x = (1 + flake.x + dt * drift / width) % 1
      const x = flake.x * width
      const y = flake.y * height
      const r = 0.65 + 1.65 * z
      ctx.globalAlpha = 0.33 + z * 0.45
      ctx.beginPath()
      ctx.arc(x, y, r, 0, Math.PI * 2)
      ctx.fill()
      if (z > 0.68) {
        ctx.globalAlpha = 0.1
        ctx.beginPath()
        ctx.arc(x, y, r * 2.2, 0, Math.PI * 2)
        ctx.fill()
      }
    }
  }
  const sync = () => {
    toggle.setAttribute('aria-pressed', String(active))
    cancelAnimationFrame(frame)
    if (active && visible && !document.hidden) frame = requestAnimationFrame(draw)
    else ctx.clearRect(0, 0, canvas.width, canvas.height)
  }
  toggle.hidden = false
  toggle.onclick = () => {
    active = !active
    sync()
  }
  motion.addEventListener('change', () => {
    active = motion.matches
    sync()
  })
  document.addEventListener('visibilitychange', sync)
  resize()
  new ResizeObserver(resize).observe(hero)
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting
    sync()
  }).observe(hero)
}
