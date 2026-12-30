import { useEffect, useRef, useState } from 'react'
import { ApiError, sessionExpired } from './api'
import { getCourse, listCourses, type Course, type CourseSummary } from './courseApi'
import CourseForm from './CourseForm'
import Icon from './Icon'
import type { Labels } from './labels'

interface CourseProps {
  id: string
  text: Labels
  onExpired: () => void
}

function CourseDialog({ id, course, text, onExpired, onClose }: CourseProps & {
  course: CourseSummary
  onClose: () => void
}) {
  const dialog = useRef<HTMLDialogElement>(null)
  const [details, setDetails] = useState<Course>()
  const [error, setError] = useState<keyof Labels>()

  useEffect(() => {
    const panel = dialog.current!
    panel.showModal()
    const controller = new AbortController()
    getCourse(id, course.courseId, controller.signal)
      .then(data => setDetails(data.courses))
      .catch(error => {
        if (controller.signal.aborted) return
        if (sessionExpired(error)) onExpired()
        else setError(error instanceof ApiError && error.status === 404 ? 'missingCourse' : 'unavailable')
      })
    return () => {
      controller.abort()
      panel.close()
    }
  }, [course.courseId, id, onExpired])

  return (
    <dialog ref={dialog} className="course-details surface" aria-labelledby="course-title"
      onCancel={onClose} onClick={event => { if (event.target === event.currentTarget) onClose() }}>
      <div>
        <button className="close" aria-label={text.close} onClick={onClose}><Icon name="close" /></button>
        <span className="code">{course.courseCode}</span>
        <h2 id="course-title">{course.courseName}</h2>
        <dl>
          <div><dt>{text.courseCredit}</dt><dd>{course.courseCredit}</dd></div>
          <div><dt>{text.finalGrade}</dt><dd>{course.finalGrade ?? text.pending}</dd></div>
          {details && (['courseDescription', 'courseRequirement'] as const).map(key => (
            <div key={key}><dt>{text[key]}</dt><dd>{details[key] || text.noNotes}</dd></div>
          ))}
        </dl>
        {!details && (error ? <p role="alert">{text[error]}</p> : <p role="status">{text.loadingDetails}</p>)}
      </div>
    </dialog>
  )
}

export default function Courses({ id, text, route, onExpired }: CourseProps & { route: string }) {
  const [courses, setCourses] = useState<CourseSummary[]>()
  const [query, setQuery] = useState('')
  const [selected, setSelected] = useState<CourseSummary>()
  const [failed, setFailed] = useState(false)
  const [added, setAdded] = useState<number>()
  const search = useRef<HTMLInputElement>(null)
  const newestCard = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    const controller = new AbortController()
    listCourses(id, controller.signal)
      .then(data => setCourses(data.courses))
      .catch(error => {
        if (controller.signal.aborted) return
        if (sessionExpired(error)) onExpired()
        else setFailed(true)
      })
    return () => controller.abort()
  }, [id, onExpired])

  useEffect(() => {
    if (added === undefined || route !== '#courses') return
    newestCard.current?.scrollIntoView({ block: 'nearest' })
    const timer = setTimeout(() => setAdded(undefined), 3000)
    return () => clearTimeout(timer)
  }, [added, route])

  if (failed) return (
    <div className="status">
      <p role="alert">{text.unavailable}</p>
      <button className="secondary" onClick={() => location.reload()}>{text.retry}</button>
    </div>
  )
  if (!courses) return <p className="status" role="status">{text.loadingCourses}</p>

  function append(course: Course) {
    setCourses(previous => [...(previous ?? []), course])
    setQuery('')
    setAdded(course.courseId)
    if (location.hash === route) location.replace('#courses')
  }

  if (!courses.length || route === '#courses/add') {
    return <CourseForm id={id} text={text} first={!courses.length} onAdd={append} onExpired={onExpired} />
  }

  const keyword = query.trim().toLowerCase()
  const results = courses.filter(course =>
    course.courseCode.toLowerCase().includes(keyword) || course.courseName.toLowerCase().includes(keyword))

  function clearSearch() {
    setQuery('')
    search.current?.focus()
  }

  return (
    <section className="course-list">
      <div className="section-heading">
        <h1>{text.courses} <span>{courses.length}</span></h1>
        <a className="action" href="#courses/add" onClick={() => setAdded(undefined)}><Icon name="plus" />{text.addCourse}</a>
      </div>
      <div className="search-row">
        <div className="input-box">
          <Icon name="search" />
          <input type="search" ref={search} autoFocus={route === '#courses/search'}
            placeholder={text.search} aria-label={text.search} value={query}
            onChange={event => setQuery(event.target.value)} />
          {query && <button className="close" aria-label={text.clearSearch} onClick={clearSearch}><Icon name="close" /></button>}
        </div>
        {added !== undefined && <p role="status" className="notice"><Icon name="check" />{text.added}</p>}
      </div>
      <div className="card-grid">
        {results.map(course => (
          <button className="course-card" key={course.courseId} onClick={() => setSelected(course)}
            ref={course.courseId === added ? newestCard : null}
            data-new={course.courseId === added || undefined} aria-haspopup="dialog">
            <span className="code"><Icon name="book" />{course.courseCode}</span>
            <Icon name="chevron" />
            <strong>{course.courseName}</strong>
            <span className="metrics">
              <span>{text.courseCredit} <b>{course.courseCredit}</b></span>
              <span>{text.finalGrade} <b>{course.finalGrade ?? text.pending}</b></span>
            </span>
          </button>
        ))}
      </div>
      {!results.length && (
        <div className="status">
          <p role="status">{text.emptySearch}</p>
          <button className="secondary" onClick={clearSearch}>{text.clearSearch}</button>
        </div>
      )}
      {selected && (
        <CourseDialog id={id} text={text} course={selected} onExpired={onExpired} onClose={() => setSelected(undefined)} />
      )}
    </section>
  )
}
