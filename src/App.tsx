import { lazy, Suspense, useEffect, useRef, useState } from 'react'

const VirtualRoom = lazy(() => import('./components/VirtualRoom'))
const SURVEY_URL = 'https://tally.so/r/o9BlRX'

function Wordmark() {
  return <a className="wordmark" href="#top"><span className="wordmark-symbol" aria-hidden="true"><span /><span /></span>watch together</a>
}

function SurveyButton({ children }: { children: string }) {
  return <a className="button" href={SURVEY_URL}>{children}<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M4 10h11m-4-4 4 4-4 4" /></svg></a>
}

function SceneArt({ variant }: { variant: 'hero' | 'idea' | 'survey' }) {
  const [ready, setReady] = useState(false)
  const [mountScene, setMountScene] = useState(false)
  const hostRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (variant === 'hero') {
      const timer = window.setTimeout(() => setMountScene(true), 120)
      return () => window.clearTimeout(timer)
    }
    const host = hostRef.current
    if (!host) return
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setMountScene(true)
        observer.disconnect()
      }
    }, { rootMargin: '220px' })
    observer.observe(host)
    return () => observer.disconnect()
  }, [variant])

  return <div className={`scene-art scene-art-${variant}`} ref={hostRef} aria-hidden="true">
    <img className={`scene-poster${ready ? ' scene-poster-ready' : ''}`} src={`/scenes/${variant}.jpg`} alt="" loading={variant === 'hero' ? 'eager' : 'lazy'} fetchPriority={variant === 'hero' ? 'high' : 'auto'} />
    <Suspense fallback={null}>{mountScene && <VirtualRoom variant={variant} onReady={() => setReady(true)} />}</Suspense>
  </div>
}

function App() {
  return <>
    <header className="site-header" id="top"><div className="header-inner"><Wordmark /><nav className="main-nav" aria-label="Main navigation"><a className="nav-idea" href="#idea">The idea</a><SurveyButton>Take the survey</SurveyButton></nav></div></header>
    <main>
      <section className="hero section-wrap" aria-labelledby="hero-title">
        <div className="hero-copy"><p className="eyebrow"><span className="status-dot" />A small idea about staying close</p><h1 id="hero-title">Far apart.<br /><span>Still together.</span></h1><p className="hero-description">Imagine watching a video, sharing a laugh, or enjoying a moment with someone — even when you&apos;re in different places.</p><div className="hero-actions"><SurveyButton>Take the 2-minute survey</SurveyButton><a className="text-link" href="#idea">See the idea <span aria-hidden="true">↓</span></a></div><p className="hero-note">An idea in progress, shaped by real people.</p></div>
        <div className="room-stage"><SceneArt variant="hero" /><div className="room-caption" aria-hidden="true"><span>A SHARED MOMENT</span><strong>WATCH <i /> LISTEN <i /> BE TOGETHER</strong></div></div>
      </section>
      <section className="concept section-wrap" id="idea" aria-labelledby="idea-title"><div className="concept-copy"><p className="eyebrow">What we&apos;re exploring</p><h2 id="idea-title">One moment, shared from anywhere.</h2><p className="section-description">A simple way to watch, talk, and feel close with someone in another place.</p><ul className="idea-list" aria-label="What we're exploring"><li>Watch</li><li>Talk</li><li>Feel close</li></ul></div><div className="art-panel"><SceneArt variant="idea" /></div></section>
      <section className="survey-band" aria-labelledby="survey-title"><div className="survey-inner section-wrap"><div className="survey-copy"><p className="eyebrow">Early idea research</p><h2 id="survey-title">Help shape<br />the idea.</h2><p>Tell us what sharing a video with someone far away could feel like.</p><div className="survey-actions"><SurveyButton>Share your thoughts</SurveyButton><span className="survey-note">About 2 minutes. No sign-up needed.</span></div></div><div className="art-panel"><SceneArt variant="survey" /></div></div></section>
    </main>
    <footer className="site-footer section-wrap"><div className="footer-main"><Wordmark /><p>An early idea about sharing moments,<br className="desktop-break" /> wherever we are.</p></div><div className="footer-bottom"><span>© 2026 Watch Together</span><a href="#top">Back to top <span aria-hidden="true">↑</span></a></div></footer>
  </>
}

export default App
