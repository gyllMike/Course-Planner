import { useCallback, useEffect, useState } from 'react'
import AuthForm from './AuthForm'
import Icon from './Icon'
import { labels, type Language } from './labels'
import Workspace from './Workspace'
import './App.css'
import './Workspace.css'

const sessionKey = 'controlUserSessionId'
const navigation = [
  { page: 'guide', icon: 'compass' },
  { page: 'courses', icon: 'grid' },
  { page: 'me', icon: 'user' },
] as const

export default function App() {
  const [language, setLanguage] = useState<Language>(() =>
    localStorage.getItem('language') === 'zh' ? 'zh' : 'en')
  const [session, setSession] = useState(() => sessionStorage.getItem(sessionKey))
  const [expired, setExpired] = useState(false)
  const [route, setRoute] = useState(location.hash)
  const register = location.pathname === '/register'
  const text = labels[language]
  const page = navigation.find(item => route.split('/')[0] === '#' + item.page)?.page ?? 'guide'
  const title = session ? text[page] : register ? text.register : text.logIn

  useEffect(() => {
    function navigate() {
      setRoute(location.hash)
      window.scrollTo(0, 0)
    }
    window.addEventListener('hashchange', navigate)
    return () => window.removeEventListener('hashchange', navigate)
  }, [])

  useEffect(() => {
    document.documentElement.lang = language === 'zh' ? 'zh-CN' : 'en'
    document.title = `${title} · Course Planner`
    localStorage.setItem('language', language)
  }, [language, title])

  function startSession(id: string) {
    sessionStorage.setItem(sessionKey, id)
    history.replaceState(null, '', '/')
    setRoute('')
    setSession(id)
  }

  const endSession = useCallback((expired: boolean) => {
    sessionStorage.removeItem(sessionKey)
    history.replaceState(null, '', '/')
    setRoute('')
    setExpired(expired)
    setSession(null)
  }, [])

  return (
    <div className={session ? 'workspace' : register ? 'scene register' : 'scene'}>
      <header>
        <div className="brand">
          <img src="/favicon.svg" width="44" height="40" alt="" />
          Course Planner
        </div>
        {session && (
          <nav aria-label={text.navigation}>
            {navigation.map(item => (
              <a key={item.page} href={'#' + item.page} aria-current={page === item.page ? 'page' : undefined}>
                <Icon name={item.icon} />{text[item.page]}
              </a>
            ))}
          </nav>
        )}
        <label className="language">
          <Icon name="globe" />
          <select aria-label={text.language} value={language}
            onChange={event => setLanguage(event.target.value as Language)}>
            <option value="en" lang="en">English</option>
            <option value="zh" lang="zh-CN">简体中文</option>
          </select>
          <Icon name="chevron" />
        </label>
      </header>
      <main>
        {session ? (
          <Workspace id={session} page={page} route={route} text={text} onEnd={endSession} />
        ) : (
          <AuthForm mode={register ? 'register' : 'login'} text={text} expired={expired} onSuccess={startSession} />
        )}
      </main>
      <footer className="version"><span lang="zh-CN">测试版 0.1</span> · <span lang="en">Beta 0.1</span></footer>
    </div>
  )
}
