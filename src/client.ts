import '@fontsource-variable/onest'
import './styles.css'
import './secondary.css'
import './community-plus.css'
import './first-snow.css'
import './garland.css'
import './stable.css'
import { setupGarland } from './cord'
import { setupSnow } from './snow'

const one = <T extends HTMLElement = HTMLElement>(q: string, root: ParentNode = document) =>
  root.querySelector<T>(q)!
const all = <T extends HTMLElement = HTMLElement>(q: string, root: ParentNode = document) => [
  ...root.querySelectorAll<T>(q),
]
const motion = matchMedia('(prefers-reduced-motion: no-preference)')
const lang = document.documentElement.lang
const home = document.body.dataset.page === 'home'
setupGarland()

// Explicit language routes remain shareable. A new visit to the root remembers a previous selection.
const locales = all<HTMLAnchorElement>('.locale a')
for (const link of locales) {
  link.addEventListener('click', () => {
    try {
      localStorage.setItem('playspace-site:lang', link.hreflang)
    } catch {}
    link.hash = location.hash
    link.search = location.search
  })
}
try {
  if (
    home &&
    lang === 'ru' &&
    !location.hash &&
    !location.search &&
    !document.referrer &&
    performance
      .getEntriesByType('navigation')
      .some((n) => (n as PerformanceNavigationTiming).type === 'navigate') &&
    localStorage.getItem('playspace-site:lang') === 'en'
  ) {
    location.replace(locales[1].href)
  }
} catch {}

const header = one('header'),
  menu = one('#menu-toggle')
function toggleMenu(show: boolean) {
  menu.setAttribute('aria-expanded', String(show))
  header.classList.toggle('open', show)
}
menu.onclick = (e) => {
  const show = !header.classList.contains('open')
  toggleMenu(show)
  if (show && !e.detail) one('#nav a').focus()
}
document.addEventListener('click', (e) => {
  if (!(e.target as Element).closest('#menu-toggle')) toggleMenu(false)
})
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && header.classList.contains('open')) {
    toggleMenu(false)
    menu.focus()
  }
})
header.addEventListener('focusout', (e) => {
  if (e.relatedTarget && !header.contains(e.relatedTarget as Node)) toggleMenu(false)
})

if (home) {
  const sections = all('[data-section]').flatMap((link) => {
    const target = document.getElementById(link.dataset.section!)
    return target ? [{ target, link }] : []
  })
  const hero = one('.hero')
  setupSnow(hero, motion)
  let ticking = false
  function position() {
    const current =
      scrollY + innerHeight >= document.documentElement.scrollHeight - 4
        ? sections.at(-1)
        : sections.findLast((item) => item.target.getBoundingClientRect().top <= header.offsetHeight + 80)
    for (const entry of sections) {
      if (entry === current) entry.link.setAttribute('aria-current', 'location')
      else entry.link.removeAttribute('aria-current')
    }
    ticking = false
  }
  position()
  window.addEventListener(
    'scroll',
    () => {
      if (!ticking) {
        ticking = true
        requestAnimationFrame(position)
      }
    },
    { passive: true },
  )
  window.addEventListener('resize', position)
  motion.addEventListener('change', position)
  if ('IntersectionObserver' in window && motion.matches) {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries)
          if (entry.isIntersecting) {
            entry.target.classList.remove('waiting')
            observer.unobserve(entry.target)
          }
      },
      { rootMargin: '60px' },
    )
    for (const node of all('.reveal')) {
      if (node.getBoundingClientRect().top > innerHeight) {
        node.classList.add('waiting')
        observer.observe(node)
      }
    }
  }

  const looks = all<HTMLButtonElement>('[data-theme-choice]')
  for (const choice of looks) choice.onclick = () => {
    const { themeChoice, sky, image, caption } = choice.dataset
    const frame = one<HTMLAnchorElement>('#themes .frame')
    const screenshot = one<HTMLImageElement>('img', frame)
    one('#themes').dataset.active = themeChoice
    one<HTMLImageElement>('#themes .landscape').src = sky!
    screenshot.alt = 'PlaySpace Atmosphere · ' + caption
    screenshot.src = image!
    frame.href = image!
    for (const look of looks) look.setAttribute('aria-pressed', String(look === choice))
  }
  const viewer = one<HTMLDialogElement>('#lightbox')
  const large = one<HTMLImageElement>('img', viewer)
  const gallery = all<HTMLAnchorElement>('[data-zoom="gallery"]')
  let index = 0
  function display(link: HTMLAnchorElement) {
    index = gallery.indexOf(link)
    const caption = link.dataset.caption || one<HTMLImageElement>('img', link).alt
    large.alt = caption
    large.src = link.href
    one('.viewer > div span', viewer).textContent =
      (index < 0 ? '' : index + 1 + ' / ' + gallery.length + ' · ') + caption
    one<HTMLAnchorElement>('[data-tour]').onclick = e => {
    if (e.ctrlKey || e.metaKey || e.shiftKey || !viewer.showModal || !gallery.length) return
    e.preventDefault()
    display(gallery[0])
    viewer.showModal()
  }
  for (const arrow of all('[data-step]', viewer)) arrow.hidden = index < 0
  }
  function move(step: number) {
    if (index >= 0) display(gallery[(index + step + gallery.length) % gallery.length])
  }
  for (const link of all<HTMLAnchorElement>('[data-zoom]'))
    link.onclick = (e) => {
      if (e.ctrlKey || e.metaKey || e.shiftKey || !viewer.showModal) return
      e.preventDefault()
      display(link)
      viewer.showModal()
    }
  one<HTMLAnchorElement>('[data-tour]').onclick = e => {
    if (e.ctrlKey || e.metaKey || e.shiftKey || !viewer.showModal || !gallery.length) return
    e.preventDefault()
    display(gallery[0])
    viewer.showModal()
  }
  for (const arrow of all('[data-step]', viewer)) arrow.onclick = () => move(Number(arrow.dataset.step))
  viewer.onkeydown = (e) => {
    if (e.key === 'ArrowRight') move(1)
    if (e.key === 'ArrowLeft') move(-1)
  }

  const cinema = one<HTMLDialogElement>('#cinema')
  const video = one<HTMLVideoElement>('video', cinema)
  const trailerTitle = cinema.getAttribute('aria-label')!
  const videoTitle = video.getAttribute('aria-label')!
  for (const trigger of all<HTMLAnchorElement>('[data-wallpaper-preview]')) {
    trigger.onclick = (e) => {
      if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey || !cinema.showModal) return
      e.preventDefault()
      cinema.setAttribute('aria-label', trigger.dataset.videoTitle || trailerTitle)
      video.setAttribute('aria-label', trigger.dataset.videoTitle || videoTitle)
      video.poster = trigger.dataset.poster || video.dataset.poster!
      video.src = trigger.href
      cinema.showModal()
      video.play().catch(() => {
        /* Native controls allow manual playback. */
      })
    }
  }
  cinema.onclose = () => {
    video.pause()
    video.removeAttribute('src')
    video.removeAttribute('poster')
    video.load()
  }
  for (const dialog of [viewer, cinema]) {
    one('[data-close]', dialog).onclick = () => dialog.close()
    dialog.onclick = (e) => {
      if (e.target === dialog) dialog.close()
    }
  }
}

// Local filters do not send or persist user input.
for (const field of all('[data-filter]')) {
  const box = one<HTMLInputElement>('input', field)
  const output = one('output', field)
  const items = all(field.dataset.filter!).map(row => [row, row.textContent?.toLowerCase() || ''] as const)
  field.hidden = false
  function update() {
    const key = box.value.trim().toLowerCase()
    let count = 0
    for (const [row, text] of items) {
      row.hidden = !text.includes(key)
      if (!row.hidden) count++
    }
    output.textContent = !key ? '' : count ? count + ' / ' + items.length :
      (lang === 'ru' ? 'Нет совпадений' : 'No matches')
  }
  box.addEventListener('input', update)
  if (field.dataset.filter === '.ps-sub-release') {
    window.addEventListener('hashchange', () => {
      if (!location.hash) return
      box.value = ''
      update()
      document.getElementById(location.hash.slice(1))?.scrollIntoView()
    })
  }
  update()
}
for (const copy of all<HTMLButtonElement>('[data-copy]')) {
  if (!navigator.clipboard?.writeText) continue
  copy.hidden = false
  const label = copy.textContent
  let timer = 0
  copy.onclick = async () => {
    try {
      await navigator.clipboard.writeText(copy.dataset.copy!)
      copy.textContent = lang === 'ru' ? 'Скопировано' : 'Copied'
    } catch {
      copy.textContent = lang === 'ru' ? 'Выделите сумму выше и скопируйте вручную' : 'Select and copy the hash above'
    }
    clearTimeout(timer)
    timer = window.setTimeout(() => { copy.textContent = label }, 2800)
  }
}
