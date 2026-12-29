import { For, render } from '@solidjs/web'
import { createEffect, createMemo, createSignal, onSettled } from 'solid-js'
import './app.less'

const CHAPTERS = [
  'first-hello|初见|The first hello|2015-09-04|从这一天起，故事有了开头。|距离第一次相遇',
  'falling-in-love|心动|A little closer|2016-02-05|平凡的日子，也开始值得期待。|心动之后的每一天',
  'hand-in-hand|执手|All our tomorrows|2023-08-22|把往后的日子，一起慢慢走。|携手走过的时光',
].map((row) => {
  const [id, title, en, date, quote, caption] = row.split('|')
  return { id, title, en, date, quote, caption, ts: new Date(`${date}T00:00:00`).getTime() }
})
const UNITS = [
  ['时', 'HOURS'],
  ['分', 'MINUTES'],
  ['秒', 'SECONDS'],
] as const
const EQ_BARS = ['a', 'b', 'c', 'd'] as const
const AUDIO_LABELS = {
  loading: ['正在加载', '正在加载音乐'],
  on: ['音乐已开启', '暂停音乐'],
  off: ['听见故事', '播放音乐'],
} as const
const STORY_AUDIO_URL = `${import.meta.env.BASE_URL}/story.mp3`

async function shareStory() {
  const url = new URL(window.location.href)
  url.hash = ''
  if (navigator.share) {
    try {
      await navigator.share({
        title: '💍 Xinlü & Xiongjian · From Hello to Forever',
        text: '从初见，到余生。故事还在继续。',
        url: url.href,
      })
      return ''
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') return ''
    }
  }
  try {
    await navigator.clipboard.writeText(url.href)
    return '故事链接已复制，可以分享给朋友了。'
  } catch {
    return '暂时无法自动分享，请复制浏览器地址栏中的链接。'
  }
}

function App() {
  const [now, setNow] = createSignal(Date.now())
  const [notice, setNotice] = createSignal('')
  let mainEl: HTMLElement | undefined

  onSettled(() => {
    let id: number
    const tick = () => {
      const t = Date.now()
      setNow(t)
      id = window.setTimeout(tick, 1000 - (t % 1000))
    }
    tick()
    return () => window.clearTimeout(id)
  })

  onSettled(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const io = new IntersectionObserver(
      (es) => {
        for (const e of es)
          if (e.isIntersecting) {
            e.target.removeAttribute('data-pending')
            io.unobserve(e.target)
          }
      },
      { threshold: 0.15 }
    )
    const targets = mainEl?.querySelectorAll('[data-reveal]') ?? []
    for (const el of targets) {
      el.setAttribute('data-pending', '')
      io.observe(el)
    }
    return () => io.disconnect()
  })

  return (
    <main class='page' id='our-story' ref={mainEl}>
      <a class='skip' href='#first-hello'>
        跳到我们的故事
      </a>
      <section class='cover' aria-labelledby='cover-title'>
        <header>
          <a class='brand' href='#our-story'>
            OUR STORY<span>始于二〇一五</span>
          </a>
          <nav aria-label='故事章节'>
            <For each={CHAPTERS}>
              {(c, i) => (
                <a href={`#${c.id}`}>
                  <span>0{i() + 1}</span> {c.title}
                </a>
              )}
            </For>
          </nav>
        </header>
        <div class='hero'>
          <div class='orbits' aria-hidden='true' />
          <p class='eyebrow'>A STORY STILL UNFOLDING</p>
          <p class='script' aria-hidden='true'>
            Our story
          </p>
          <h1 id='cover-title'>我们的故事</h1>
          <p class='sub'>从初见，到余生。</p>
          <p class='date'>
            <time datetime='2015-09-04'>2015.09.04</time>
            <span aria-hidden='true' />
            未完待续
          </p>
        </div>
        <div class='cover-foot'>
          <p>一段时光，两个人。</p>
          <a class='begin' href='#first-hello'>
            翻开故事<span aria-hidden='true'>↓</span>
          </a>
          <p>EVERY SECOND, TOGETHER.</p>
        </div>
      </section>

      <For each={CHAPTERS}>
        {(c, i) => {
          const totalSec = createMemo(() => Math.floor((now() - c.ts) / 1000))
          const days = createMemo(() => Math.floor(totalSec() / 86400).toLocaleString('en-US'))
          const parts = [
            createMemo(() => String(Math.floor(totalSec() / 3600) % 24).padStart(2, '0')),
            createMemo(() => String(Math.floor(totalSec() / 60) % 60).padStart(2, '0')),
            createMemo(() => String(totalSec() % 60).padStart(2, '0')),
          ] as const
          const next = CHAPTERS[i() + 1]
          return (
            <section id={c.id} class='chapter' aria-labelledby={`${c.id}-title`}>
              <div class='inner' data-reveal='true'>
                <div class='meta'>
                  <span>CHAPTER 0{i() + 1}</span>
                  <time datetime={c.date}>{c.date.replace(/-/g, '.')}</time>
                </div>
                <div class='body'>
                  <div class='story'>
                    <span class='num' aria-hidden='true'>
                      0{i() + 1}
                    </span>
                    <p class='script'>{c.en}</p>
                    <h2 id={`${c.id}-title`}>{c.title}</h2>
                    <p class='quote'>{c.quote}</p>
                  </div>
                  <div class='counter' role='timer'>
                    <p class='cap'>{c.caption}</p>
                    <p class='days'>
                      <span>{days()}</span>
                      <span>天</span>
                    </p>
                    <div class='clock'>
                      <For each={UNITS}>
                        {([u, label], k) => (
                          <p>
                            <span>{parts[k()]()}</span>
                            <span>{u}</span>
                            <span aria-hidden='true'>{label}</span>
                          </p>
                        )}
                      </For>
                    </div>
                  </div>
                </div>
                <a class='next' href={next ? `#${next.id}` : '#to-be-continued'}>
                  {next ? `下一章 · ${next.title}` : '故事还在继续'}
                  <span aria-hidden='true'>↘</span>
                </a>
              </div>
            </section>
          )
        }}
      </For>

      <footer class='ending' id='to-be-continued'>
        <div data-reveal='true'>
          <p class='eyebrow'>THE BEST IS STILL TO COME</p>
          <p class='script' aria-hidden='true'>
            To be continued.
          </p>
          <h2>故事还在继续。</h2>
          <p class='note'>每一秒，都是我们。</p>
          <button type='button' onClick={() => void shareStory().then(setNotice)}>
            分享我们的故事<span aria-hidden='true'>↗</span>
          </button>
        </div>
        <div class='colophon'>
          <span>始于初见，终于余生。</span>
          <a href='#our-story'>回到开头 ↑</a>
        </div>
      </footer>
      <MusicPlayer onNotice={setNotice} />
      <Notice message={notice()} setMessage={setNotice} />
    </main>
  )
}

function Notice(props: { message: string; setMessage: (v: string) => void }) {
  const [hovered, setHovered] = createSignal(false)

  createEffect(
    () => [props.message, hovered()] as const,
    ([message, isHovered]) => {
      if (!message) return
      const id = isHovered ? undefined : window.setTimeout(() => props.setMessage(''), 5000)
      const onKey = (e: KeyboardEvent) => e.key === 'Escape' && props.setMessage('')
      document.addEventListener('keydown', onKey)
      return () => {
        window.clearTimeout(id)
        document.removeEventListener('keydown', onKey)
      }
    }
  )

  return (
    <div
      class='notice'
      role='status'
      aria-atomic='true'
      data-visible={props.message ? 'true' : 'false'}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      {props.message}
    </div>
  )
}

function MusicPlayer(props: { onNotice: (msg: string) => void }) {
  let audio: HTMLAudioElement | undefined
  let starting = false
  const [state, setState] = createSignal<'off' | 'loading' | 'on'>('off')

  onSettled(() => {
    let active = true
    const a = new Audio(STORY_AUDIO_URL)
    a.loop = true
    a.volume = 0.45
    a.onplay = () => {
      starting = false
      setState('on')
    }
    a.onpause = () => {
      starting = false
      setState('off')
    }
    a.onerror = () => {
      starting = false
      setState('off')
      props.onNotice('音乐暂时无法播放，请稍后重试。')
    }
    audio = a
    const events = ['click', 'touchend', 'keydown'] as const
    const remove = () => {
      for (const ev of events) window.removeEventListener(ev, unlock, true)
    }
    const unlock = (e: Event) => {
      remove()
      if ((e.target as Element | null)?.closest('.music')) return
      void a.play().catch(() => {})
    }
    void a.play().catch(() => {
      if (!active) return
      for (const ev of events) window.addEventListener(ev, unlock, true)
    })
    return () => {
      active = false
      remove()
      a.pause()
      audio = undefined
    }
  })

  const toggle = async () => {
    const a = audio
    if (!a || starting) return
    if (state() === 'on') return a.pause()
    starting = true
    setState('loading')
    try {
      await a.play()
      setState('on')
    } catch {
      setState('off')
      props.onNotice('音乐暂时无法播放，请稍后重试。')
    } finally {
      starting = false
    }
  }

  return (
    <div class='music'>
      <span aria-hidden='true'>{AUDIO_LABELS[state()][0]}</span>
      <button
        type='button'
        aria-label={AUDIO_LABELS[state()][1]}
        aria-pressed={state() === 'on' ? 'true' : 'false'}
        disabled={state() === 'loading'}
        onClick={() => void toggle()}
        data-playing={state() === 'on' ? 'true' : 'false'}
      >
        <span class='eq' aria-hidden='true'>
          <For each={EQ_BARS}>{() => <i />}</For>
        </span>
      </button>
    </div>
  )
}

const rootEl = document.getElementById('root')
if (rootEl) render(() => <App />, rootEl)
