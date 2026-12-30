import { useCallback, useEffect, useState } from 'react'
import { sessionExpired } from './api'
import { getStudent, logOut, type Student } from './auth'
import { EditStudentForm } from './AuthForm'
import Courses from './Courses.tsx'
import Icon from './Icon'
import type { Labels } from './labels'
import orbit from './assets/orbit.svg'

const steps = [
  { href: '#courses/add', icon: 'book', title: 'addCourse', help: 'addHelp' },
  { href: '#courses/search', icon: 'search', title: 'findCourse', help: 'findHelp' },
  { href: '#me/edit', icon: 'edit', title: 'editProfile', help: 'profileHelp' },
] as const

function Guide({ text }: { text: Labels }) {
  return (
    <>
      <section className="guide-intro">
        <div>
          <h1>{text.intro}<br />Course Planner</h1>
          <p>{text.tagline}</p>
          <a className="action" href="#courses">{text.openCourses}<Icon name="arrow" /></a>
        </div>
        <img src={orbit} width="660" height="400" alt="" />
      </section>
      <section className="guide-steps">
        <h2>{text.quickStart}</h2>
        <div className="card-grid">
          {steps.map(step => (
            <a className="step-card" href={step.href} key={step.href}>
              <Icon name={step.icon} />
              <Icon name="external" />
              <h3>{text[step.title]}</h3>
              <p>{text[step.help]}</p>
            </a>
          ))}
        </div>
      </section>
    </>
  )
}

interface WorkspaceProps {
  id: string
  text: Labels
  page: 'guide' | 'courses' | 'me'
  route: string
  onEnd: (expired: boolean) => void
}

export default function Workspace({ id, text, page, route, onEnd }: WorkspaceProps) {
  const [student, setStudent] = useState<Student>()
  const [unavailable, setUnavailable] = useState(false)
  const [busy, setBusy] = useState(false)
  const [saved, setSaved] = useState(false)
  const expire = useCallback(() => onEnd(true), [onEnd])

  useEffect(() => {
    const controller = new AbortController()
    getStudent(id, controller.signal)
      .then(({ user }) => setStudent(user))
      .catch(error => {
        if (controller.signal.aborted) return
        if (sessionExpired(error)) expire()
        else setUnavailable(true)
      })
    return () => controller.abort()
  }, [id, expire])

  useEffect(() => {
    if (!saved) return
    const timer = setTimeout(() => setSaved(false), 3000)
    return () => clearTimeout(timer)
  }, [saved])

  async function signOut() {
    setBusy(true)
    try {
      await logOut(id)
      onEnd(false)
    } catch (error) {
      if (sessionExpired(error)) expire()
      else setUnavailable(true)
    } finally {
      setBusy(false)
    }
  }

  function saveProfile(profile: Student) {
    setStudent(profile)
    setSaved(true)
    if (location.hash === '#me/edit') location.replace('#me')
  }

  if (!student) {
    return unavailable ? (
      <div className="status">
        <p role="alert">{text.unavailable}</p>
        <button className="secondary" onClick={() => location.reload()}>{text.retry}</button>
      </div>
    ) : <p className="status" role="status">{text.loading}</p>
  }
  if (page === 'guide') return <Guide text={text} />
  if (page === 'courses') return <Courses id={id} text={text} route={route} onExpired={expire} />

  if (route === '#me/edit') {
    return (
      <section className="editor">
        <h1>{text.editProfile}</h1>
        <div className="surface">
          <EditStudentForm id={id} student={student} text={text} onSave={saveProfile} onExpired={expire} />
        </div>
      </section>
    )
  }

  return (
    <section className="editor">
      <div className="section-heading">
        <h1>{text.personal}</h1>
        <a className="secondary" href="#me/edit"><Icon name="edit" />{text.edit}</a>
      </div>
      <dl className="profile surface">
        {(['nameFirst', 'nameLast', 'email', 'school', 'programName', 'age'] as const).map(key => (
          <div key={key}><dt>{text[key]}</dt><dd>{student[key]}</dd></div>
        ))}
      </dl>
      <div className="profile-actions">
        <button className="secondary" disabled={busy} onClick={signOut}>
          <Icon name="logout" />{busy ? text.loggingOut : text.logOut}
        </button>
        {saved && <p className="notice" role="status"><Icon name="check" />{text.profileSaved}</p>}
        {unavailable && <p role="alert" className="error">{text.unavailable}</p>}
      </div>
    </section>
  )
}
