import { StrictMode, useEffect, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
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
const AUDIO_LABELS = {
  loading: ['正在加载', '正在加载音乐'],
  on: ['音乐已开启', '暂停音乐'],
  off: ['听见故事', '播放音乐'],
} as const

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
  const [now, setNow] = useState(Date.now)
  const [notice, setNotice] = useState('')

  useEffect(() => {
    let id: number
    const tick = () => {
      const t = Date.now()
      setNow(t)
      id = window.setTimeout(tick, 1000 - (t % 1000))
    }
    tick()
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches)
      return () => window.clearTimeout(id)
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
    for (const el of document.querySelectorAll('[data-reveal]')) {
      el.setAttribute('data-pending', '')
      io.observe(el)
    }
    return () => {
      window.clearTimeout(id)
      io.disconnect()
    }
  }, [])

  return (
    <main className='page' id='our-story'>
      <a className='skip' href='#first-hello'>
        跳到我们的故事
      </a>
      <section className='cover' aria-labelledby='cover-title'>
        <header>
          <a className='brand' href='#our-story'>
            OUR STORY<span>始于二〇一五</span>
          </a>
          <nav aria-label='故事章节'>
            {CHAPTERS.map((c, i) => (
              <a key={c.id} href={`#${c.id}`}>
                <span>0{i + 1}</span> {c.title}
              </a>
            ))}
          </nav>
        </header>
        <div className='hero'>
          <div className='orbits' aria-hidden='true' />
          <p className='eyebrow'>A STORY STILL UNFOLDING</p>
          <p className='script' aria-hidden='true'>
            Our story
          </p>
          <h1 id='cover-title'>我们的故事</h1>
          <p className='sub'>从初见，到余生。</p>
          <p className='date'>
            <time dateTime='2015-09-04'>2015.09.04</time>
            <span aria-hidden='true' />
            未完待续
          </p>
        </div>
        <div className='cover-foot'>
          <p>一段时光，两个人。</p>
          <a className='begin' href='#first-hello'>
            翻开故事<span aria-hidden='true'>↓</span>
          </a>
          <p>EVERY SECOND, TOGETHER.</p>
        </div>
      </section>

      {CHAPTERS.map((c, i) => {
        const s = Math.floor((now - c.ts) / 1000)
        const parts = [Math.floor(s / 3600) % 24, Math.floor(s / 60) % 60, s % 60]
        const next = CHAPTERS[i + 1]
        return (
          <section key={c.id} id={c.id} className='chapter' aria-labelledby={`${c.id}-title`}>
            <div className='inner' data-reveal>
              <div className='meta'>
                <span>CHAPTER 0{i + 1}</span>
                <time dateTime={c.date}>{c.date.replace(/-/g, '.')}</time>
              </div>
              <div className='body'>
                <div className='story'>
                  <span className='num' aria-hidden='true'>
                    0{i + 1}
                  </span>
                  <p className='script'>{c.en}</p>
                  <h2 id={`${c.id}-title`}>{c.title}</h2>
                  <p className='quote'>{c.quote}</p>
                </div>
                <div className='counter' role='timer'>
                  <p className='cap'>{c.caption}</p>
                  <p className='days'>
                    <span>{Math.floor(s / 86400).toLocaleString('en-US')}</span>
                    <span>天</span>
                  </p>
                  <div className='clock'>
                    {UNITS.map(([u, label], k) => (
                      <p key={u}>
                        <span>{String(parts[k]).padStart(2, '0')}</span>
                        <span>{u}</span>
                        <span aria-hidden='true'>{label}</span>
                      </p>
                    ))}
                  </div>
                </div>
              </div>
              <a className='next' href={next ? `#${next.id}` : '#to-be-continued'}>
                {next ? `下一章 · ${next.title}` : '故事还在继续'}
                <span aria-hidden='true'>↘</span>
              </a>
            </div>
          </section>
        )
      })}

      <footer className='ending' id='to-be-continued'>
        <div data-reveal>
          <p className='eyebrow'>THE BEST IS STILL TO COME</p>
          <p className='script' aria-hidden='true'>
            To be continued.
          </p>
          <h2>故事还在继续。</h2>
          <p className='note'>每一秒，都是我们。</p>
          <button type='button' onClick={() => void shareStory().then(setNotice)}>
            分享我们的故事<span aria-hidden='true'>↗</span>
          </button>
        </div>
        <div className='colophon'>
          <span>始于初见，终于余生。</span>
          <a href='#our-story'>回到开头 ↑</a>
        </div>
      </footer>
      <MusicPlayer onNotice={setNotice} />
      <Notice message={notice} setMessage={setNotice} />
    </main>
  )
}

function Notice({ message, setMessage }: { message: string; setMessage: (v: string) => void }) {
  const [hovered, setHovered] = useState(false)
  useEffect(() => {
    if (!message) return
    const id = hovered ? undefined : window.setTimeout(() => setMessage(''), 5000)
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setMessage('')
    document.addEventListener('keydown', onKey)
    return () => {
      window.clearTimeout(id)
      document.removeEventListener('keydown', onKey)
    }
  }, [message, hovered, setMessage])
  return (
    <div
      className='notice'
      role='status'
      aria-atomic='true'
      data-visible={Boolean(message)}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      {message}
    </div>
  )
}

function MusicPlayer({ onNotice }: { onNotice: (msg: string) => void }) {
  const ref = useRef<HTMLAudioElement | null>(null)
  const [state, setState] = useState<'off' | 'loading' | 'on'>('off')

  useEffect(() => {
    let active = true
    const a = new Audio('/time/story.mp3')
    a.loop = true
    a.volume = 0.45
    a.onplay = () => setState('on')
    a.onpause = () => setState('off')
    a.onerror = () => {
      setState('off')
      onNotice('音乐暂时无法播放，请稍后重试。')
    }
    ref.current = a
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
      ref.current = null
    }
  }, [onNotice])

  const toggle = async () => {
    const a = ref.current
    if (!a) return
    if (state === 'on') return a.pause()
    setState('loading')
    try {
      await a.play()
      setState('on')
    } catch {
      setState('off')
      onNotice('音乐暂时无法播放，请稍后重试。')
    }
  }
  const [text, aria] = AUDIO_LABELS[state]
  return (
    <div className='music'>
      <span aria-hidden='true'>{text}</span>
      <button
        type='button'
        aria-label={aria}
        aria-pressed={state === 'on'}
        disabled={state === 'loading'}
        onClick={() => void toggle()}
        data-playing={state === 'on'}
      >
        <span className='eq' aria-hidden='true'>
          {['a', 'b', 'c', 'd'].map((k) => (
            <i key={k} />
          ))}
        </span>
      </button>
    </div>
  )
}

const rootEl = document.getElementById('root')
if (rootEl)
  createRoot(rootEl).render(
    <StrictMode>
      <App />
    </StrictMode>
  )
