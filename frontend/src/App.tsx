import { useCallback, useEffect, useState } from 'react'
import { ApiError, getStudent, logOut, type Student } from './auth'
import AuthForm from './AuthForm'
import Icon from './Icon'
import { labels, type Labels, type Language } from './labels'
import './App.css'

interface AccountProps {
  id: string
  text: Labels
  onEnd: (expired: boolean) => void
}

function Account({ id, text, onEnd }: AccountProps) {
  const [student, setStudent] = useState<Student>()
  const [unavailable, setUnavailable] = useState(false)
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    const controller = new AbortController()
    getStudent(id, controller.signal)
      .then(({ user }) => setStudent(user))
      .catch(error => {
        if (controller.signal.aborted) return
        if (error instanceof ApiError && error.status === 401) onEnd(true)
        else setUnavailable(true)
      })
    return () => controller.abort()
  }, [id, onEnd])

  async function signOut() {
    setBusy(true)
    try {
      await logOut(id)
      onEnd(false)
    } catch (error) {
      if (error instanceof ApiError && error.status === 401) onEnd(true)
      else setUnavailable(true)
    } finally {
      setBusy(false)
    }
  }

  return (
    <section className="panel account" aria-live="polite">
      {student ? (
        <>
          <h1>{student.name}</h1>
          <p>{student.email}</p>
          <dl>
            {(['school', 'programName', 'age'] as const).map(key => (
              <div key={key}><dt>{text[key]}</dt><dd>{student[key]}</dd></div>
            ))}
          </dl>
        </>
      ) : !unavailable && <p>{text.loading}</p>}
      {unavailable && <p role="alert" className="error">{text.unavailable}</p>}
      {!student && unavailable && <button className="primary" onClick={() => location.reload()}>{text.retry}</button>}
      {(student || unavailable) && (
        <button className="primary" disabled={busy} onClick={signOut}>
          {busy ? text.loggingOut : text.logOut}<Icon name="logout" />
        </button>
      )}
    </section>
  )
}

const sessionKey = 'controlUserSessionId'

export default function App() {
  const [language, setLanguage] = useState<Language>(() =>
    localStorage.getItem('language') === 'zh' ? 'zh' : 'en')
  const [session, setSession] = useState(() => sessionStorage.getItem(sessionKey))
  const [expired, setExpired] = useState(false)
  const register = location.pathname === '/register'
  const text = labels[language]
  const title = session ? text.signedIn : register ? text.register : text.logIn

  useEffect(() => {
    document.documentElement.lang = language === 'zh' ? 'zh-CN' : 'en'
    document.title = `${title} · Course Planner`
    localStorage.setItem('language', language)
  }, [language, title])

  function startSession(id: string) {
    sessionStorage.setItem(sessionKey, id)
    if (register) history.replaceState(null, '', '/')
    setSession(id)
  }

  const endSession = useCallback((expired: boolean) => {
    sessionStorage.removeItem(sessionKey)
    setExpired(expired)
    setSession(null)
  }, [])

  return (
    <div className={register ? 'scene register' : 'scene'}>
      <header>
        <div className="brand">
          <img src="/favicon.svg" width="44" height="40" alt="" />
          Course Planner
        </div>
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
        {session ? <Account id={session} text={text} onEnd={endSession} /> : (
          <AuthForm register={register} text={text} expired={expired} onSuccess={startSession} />
        )}
      </main>
    </div>
  )
}
