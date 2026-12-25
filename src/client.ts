import '@fontsource-variable/onest'
import './styles.css'
import './secondary.css'
import './community-plus.css'
import './privacy.css'
import './first-snow.css'
import './garland.css'
import { setupGarland } from './cord'
import { setupSnow } from './snow'
import { enableSiteAnalytics } from './analytics'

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
let redirecting = false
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
    redirecting = true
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
    if (!document.body.classList.contains('festive') && scrollY <= hero.offsetHeight)
      hero.style.setProperty('--shift', motion.matches ? scrollY * 0.12 + 'px' : '0px')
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

  function showFrame(frame: HTMLElement, prefix: string, caption: string) {
    const img = one<HTMLImageElement>('img', frame)
    if (img.alt === caption) return
    img.alt = caption
    img.srcset = [640, 1280, 2000].map((w) => prefix + '-' + w + '.webp ' + w + 'w').join(', ')
    img.src = prefix + '-1280.webp'
    frame.setAttribute('href', prefix + '-2000.webp')
    if (motion.matches)
      img.animate(
        [
          { opacity: 0.5, transform: 'scale(1.015)' },
          { opacity: 1, transform: 'scale(1)' },
        ],
        { duration: 380, easing: 'ease-out' },
      )
  }
  const slides = all('[data-slide]')
  let slide = 0
  function switchSlide(i: number) {
    slide = (i + slides.length) % slides.length
    const { slide: prefix, caption } = slides[slide].dataset
    showFrame(one('.stage .frame'), prefix!, caption!)
    slides.forEach((s, j) => s.setAttribute('aria-pressed', String(j === slide)))
  }
  slides.forEach((s, i) => (s.onclick = () => switchSlide(i)))
  for (const arrow of all('.slider [data-step]'))
    arrow.onclick = () => switchSlide(slide + Number(arrow.dataset.step))

  const choices = all('[data-theme-choice]')
  for (const button of choices)
    button.onclick = () => {
      const { themeChoice, sky, image, caption } = button.dataset
      one('#themes').dataset.active = themeChoice
      one<HTMLImageElement>('.landscape').src = sky!
      showFrame(one('#themes .frame'), image!, caption!)
      for (const c of choices) c.setAttribute('aria-pressed', String(c === button))
    }
  const features = all<HTMLDetailsElement>('[data-feature]')
  for (const item of features)
    item.addEventListener('toggle', () => {
      if (!item.open) return
      showFrame(one('#features .preview .frame'), item.dataset.feature!, item.dataset.caption!)
      for (const other of features) if (other !== item) other.open = false
    })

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
  for (const arrow of all('[data-step]', viewer)) arrow.onclick = () => move(Number(arrow.dataset.step))
  viewer.onkeydown = (e) => {
    if (e.key === 'ArrowRight') move(1)
    if (e.key === 'ArrowLeft') move(-1)
  }

  const cinema = one<HTMLDialogElement>('#cinema')
  const video = one<HTMLVideoElement>('video', cinema)
  const trailerTitle = cinema.getAttribute('aria-label')!
  const videoTitle = video.getAttribute('aria-label')!
  for (const trigger of all<HTMLAnchorElement>('[data-trailer], [data-wallpaper-preview]')) {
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

// Keep all existing navigation, gallery and media controls independent of analytics.
if (!redirecting) enableSiteAnalytics(import.meta.env.VITE_ANALYTICS_ORIGIN, import.meta.env.BASE_URL)
