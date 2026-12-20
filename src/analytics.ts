// Site-only counters. No shared identity, raw UTM values or client session fields.
const sources = [
  'youtube', 'shorts', 'tiktok', 'telegram', 'vk', 'reddit', 'discord',
  'github', 'search', 'blogger', 'direct', 'unknown',
] as const
const campaigns = ['enter_your_space', 'launch', 'winter', 'release', 'organic', 'unknown'] as const
type Source = (typeof sources)[number]
type Campaign = (typeof campaigns)[number]
type Attribution = { source: Source; campaign: Campaign }
type Action = 'visit' | 'download_click' | 'installer_click'
type Choice = 'allow' | 'decline' | null

const hosts: Partial<Record<Source, string[]>> = {
  youtube: ['youtube.com', 'youtu.be'],
  tiktok: ['tiktok.com'],
  telegram: ['t.me', 'telegram.me', 'telegram.org'],
  vk: ['vk.com', 'vk.ru', 'vk.cc'],
  reddit: ['reddit.com', 'redd.it'],
  discord: ['discord.com', 'discord.gg'],
  github: ['github.com'],
  search: [
    'google.com', 'google.ru', 'google.co.uk', 'google.de', 'yandex.ru', 'yandex.com', 'ya.ru',
    'bing.com', 'duckduckgo.com', 'search.yahoo.com', 'go.mail.ru', 'search.brave.com',
  ],
}

function allowed<T extends string>(choices: readonly T[], value: string): T | undefined {
  return choices.find((item) => item === value)
}

function byDomain(host: string): Source {
  if (!host) return 'direct'
  return sources.find((name) =>
    hosts[name]?.some((domain) => host === domain || host.endsWith('.' + domain)),
  ) ?? 'unknown'
}

export function classify(search: string, referringHost: string): Attribution {
  const params = new URLSearchParams(search)
  const value = (key: string) => {
    const values = params.getAll(key)
    return values.length === 0 ? undefined : values.length === 1 ? values[0].toLowerCase() : 'unknown'
  }
  const tag = value('utm_source')
  let source: Source
  if (tag === undefined) source = byDomain(referringHost)
  else if (tag === 'youtube_shorts' || (tag === 'youtube' && ['short_video', 'shorts'].includes(value('utm_medium') ?? '')))
    source = 'shorts'
  else if (['google', 'yandex', 'bing', 'duckduckgo'].includes(tag)) source = 'search'
  else if (['creator', 'influencer', 'bloggers'].includes(tag)) source = 'blogger'
  else source = allowed(sources, tag) ?? 'unknown'
  const campaign = value('utm_campaign')
  return {
    source,
    campaign: campaign === undefined ? 'organic' : campaign === 'site_launch' ? 'launch'
      : allowed(campaigns, campaign) ?? 'unknown',
  }
}

// Only configured at build time. Plain HTTP is for a local loopback test on both ends.
export function endpoint(origin: string | undefined, siteHost: string): string | null {
  if (!origin) return null
  try {
    const url = new URL(origin)
    const loopback = ['localhost', '127.0.0.1', '[::1]']
    // URL drops the default port. Accept explicit HTTPS :443 without relaxing the origin-only check.
    const origins = url.protocol === 'https:' && !url.port ? [url.origin, url.origin + ':443'] : [url.origin]
    if (!origins.some((base) => origin === base || origin === base + '/')) return null
    if (url.protocol !== 'https:' &&
      !(url.protocol === 'http:' && loopback.includes(siteHost) && loopback.includes(url.hostname))) return null
    return url.origin + '/api/v1/web'
  } catch {
    return null
  }
}

// A different collector, project prefix or consent schema requires a fresh decision.
export function enableSiteAnalytics(origin: string | undefined, base: string) {
  const configured = endpoint(origin, location.hostname)
  if (!configured || !window.fetch || !window.AbortController) return
  const url = configured

  const panel = document.querySelector<HTMLElement>('#site-privacy')!
  const openButton = document.querySelector<HTMLButtonElement>('#privacy-open')!
  const accept = document.querySelector<HTMLButtonElement>('#privacy-accept')!
  const reject = document.querySelector<HTMLButtonElement>('#privacy-reject')!
  const choiceKey = 'playspace-site:consent:v1:' + base + ':' + new URL(url).origin
  const channelKey = choiceKey + ':channel'
  const requests = new Set<AbortController>()
  let context: Attribution | null = null
  let counted = false

  function read(): Choice {
    try {
      const value = localStorage.getItem(choiceKey)
      if (value === 'allow' || value === 'decline') return value
    } catch { /* Storage is disabled. Stay off until the visitor chooses on this page. */ }
    return null
  }
  let choice = read()

  function send(event_type: Action, crossingPage = false) {
    if (choice !== 'allow' || !context || requests.size >= 8) return
    const controller = new AbortController()
    requests.add(controller)
    const timer = window.setTimeout(() => controller.abort(), 5000)
    void fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ event_type, source: context.source, campaign: context.campaign }),
      mode: 'cors',
      credentials: 'omit',
      cache: 'no-store',
      redirect: 'error',
      referrerPolicy: 'no-referrer',
      // Only a navigation to another document needs to outlive its initiating page.
      keepalive: crossingPage,
      signal: controller.signal,
    }).catch(() => { /* Optional, best effort and never retried. */ }).finally(() => {
      clearTimeout(timer)
      requests.delete(controller)
    })
  }

  function stop() {
    context = null
    for (const request of requests) request.abort()
    requests.clear()
    try { sessionStorage.removeItem(channelKey) } catch {}
  }

  function begin() {
    if (context || choice !== 'allow') return
    let previous: URL | undefined
    try { if (document.referrer) previous = new URL(document.referrer) } catch {}
    const internal = previous?.origin === location.origin && previous.pathname.startsWith(base)
    const nav = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming | undefined
    const continuation = internal || nav?.type === 'reload' || nav?.type === 'back_forward'
    if (continuation) {
      // A same-tab navigation can carry two enum values. Recheck even local storage.
      try {
        const pair = sessionStorage.getItem(channelKey)?.split('|')
        if (pair?.length === 2) {
          const source = allowed(sources, pair[0])
          const campaign = allowed(campaigns, pair[1])
          if (source && campaign) {
            context = { source, campaign }
            counted = true
            return
          }
        }
      } catch {}
    }
    context = classify(location.search, previous?.hostname ?? '')
    try { sessionStorage.setItem(channelKey, context.source + '|' + context.campaign) } catch {}
    if (!counted) {
      counted = true
      send('visit')
    }
  }

  function show(visible: boolean) {
    panel.hidden = !visible
    openButton.setAttribute('aria-expanded', String(visible))
    accept.setAttribute('aria-pressed', String(choice === 'allow'))
    reject.setAttribute('aria-pressed', String(choice === 'decline'))
    if (!visible) panel.querySelector('details')!.open = false
  }
  let fromFooter = false
  function dismiss() {
    show(false)
    if (fromFooter) openButton.focus()
    fromFooter = false
  }
  function decide(next: Exclude<Choice, null>) {
    choice = next
    try { localStorage.setItem(choiceKey, next) } catch {
      // If storage is full, an older approval must not survive a withdrawal.
      if (next === 'decline') {
        try { localStorage.removeItem(choiceKey) } catch {}
      }
    }
    if (choice === 'allow') begin()
    else stop()
    dismiss()
  }
  function refresh() {
    const saved = read()
    if (choice === saved) return
    choice = saved
    if (saved !== 'allow') stop()
    show(saved === null)
  }

  openButton.hidden = false
  openButton.onclick = () => {
    fromFooter = true
    show(true)
    panel.querySelector('button')!.focus({ preventScroll: true })
  }
  document.querySelector<HTMLButtonElement>('#privacy-close')!.onclick = dismiss
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && !panel.hidden && !document.querySelector('dialog[open]')) dismiss()
  })
  accept.onclick = () => decide('allow')
  reject.onclick = () => decide('decline')
  window.addEventListener('storage', (event) => {
    if (event.key === choiceKey || event.key === null) refresh()
  })
  window.addEventListener('pageshow', (event) => { if (event.persisted) refresh() })
  function click(event: MouseEvent) {
    if (choice !== 'allow' || !event.isTrusted || event.defaultPrevented || !(event.target instanceof Element)) return
    if (event.type === 'auxclick' && event.button !== 1) return
    const action = event.target.closest<HTMLAnchorElement>('a[data-download]')?.dataset.download
    if (action !== 'setup' && action !== 'zip' && action !== 'page') return
    begin()
    send('download_click', action === 'page')
    if (action === 'setup') send('installer_click')
  }
  document.addEventListener('click', click)
  document.addEventListener('auxclick', click)
  show(choice === null)
  if (choice === 'allow') begin()
  else stop()
}
