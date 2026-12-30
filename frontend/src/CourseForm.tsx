import { useEffect, useState, type SubmitEvent } from 'react'
import { ApiError, sessionExpired } from './api'
import { createCourse, type Course, type NewCourse } from './courseApi'
import type { Labels } from './labels'
import Icon from './Icon'

interface CourseFormProps {
  id: string
  text: Labels
  first: boolean
  onExpired: () => void
  onAdd: (course: Course) => void
}

type Problem = { field?: keyof NewCourse, message: keyof Labels }

export default function CourseForm({ id, text, first, onExpired, onAdd }: CourseFormProps) {
  const [problem, setProblem] = useState<Problem>()
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    if (problem?.field) document.getElementById(problem.field)?.focus()
  }, [problem])

  async function submit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    if (busy) return
    const form = event.currentTarget
    const data = new FormData(form)
    const read = (name: keyof NewCourse) => String(data.get(name)).trim()
    const code = read('courseCode')
    const name = read('courseName')
    const credit = read('courseCredit')
    const grade = read('finalGrade')

    function invalid(field: keyof NewCourse, message: keyof Labels) {
      setProblem({ field, message })
    }

    if (!/^[a-z0-9]{1,10}$/i.test(code)) return invalid('courseCode', 'invalidCode')
    if (!/^[a-z' -]{1,40}$/i.test(name)) return invalid('courseName', 'invalidName')
    if (!credit || !Number.isFinite(Number(credit)) || Number(credit) < 0) {
      return invalid('courseCredit', 'invalidCredit')
    }
    if (!form.querySelector<HTMLInputElement>('#finalGrade')?.validity.valid) {
      return invalid('finalGrade', 'invalidGrade')
    }

    const course: NewCourse = {
      courseCode: code.toUpperCase(),
      courseName: name,
      courseCredit: Number(credit),
      finalGrade: grade === '' ? null : Number(grade),
      courseDescription: read('courseDescription'),
      courseRequirement: read('courseRequirement'),
    }

    setBusy(true)
    try {
      const { courseId } = await createCourse(id, course)
      onAdd({ ...course, courseId })
    } catch (error) {
      if (sessionExpired(error)) onExpired()
      else if (error instanceof ApiError && error.status === 400) {
        setProblem(error.message === 'Course already exists'
          ? { field: 'courseCode', message: 'duplicateCourse' }
          : { message: 'courseFailed' })
      } else setProblem({ message: 'unavailable' })
    } finally {
      setBusy(false)
    }
  }

  function field(key: keyof NewCourse, placeholder: string) {
    const notes = key === 'courseDescription' || key === 'courseRequirement'
    const numeric = key === 'courseCredit' || key === 'finalGrade'
    const optional = notes || key === 'finalGrade'
    const invalid = problem?.field === key

    return (
      <div className="field">
        <label htmlFor={key}>{text[key]}{optional && <span>{text.optional}</span>}</label>
        {notes ? (
          <textarea id={key} name={key} placeholder={placeholder} maxLength={300} rows={3} />
        ) : (
          <div className="input-box">
            <input id={key} name={key} required={!optional} placeholder={placeholder}
              type={numeric ? 'number' : 'text'} min={numeric ? 0 : undefined}
              max={key === 'finalGrade' ? 100 : undefined} step={numeric ? 'any' : undefined}
              aria-invalid={invalid} aria-describedby={invalid ? 'course-error' : undefined} />
          </div>
        )}
        {invalid && <p className="error" id="course-error" role="alert">{text[problem.message]}</p>}
      </div>
    )
  }

  return (
    <section className="editor">
      <h1>{first ? text.firstCourse : text.addCourse}</h1>
      <form className="surface" noValidate onSubmit={submit} onInput={() => setProblem(undefined)}>
        <fieldset disabled={busy}>
          <div className="pair course-name">
            {field('courseCode', 'COMP2521')}
            {field('courseName', 'Data Structures and Algorithms')}
          </div>
          <div className="pair">
            {field('courseCredit', '6')}
            {field('finalGrade', text.pending)}
          </div>
          {field('courseDescription', text.descriptionHint)}
          {field('courseRequirement', text.requirementHint)}
        </fieldset>
        {problem && !problem.field && <p role="alert" className="error">{text[problem.message]}</p>}
        <div className="form-actions">
          {!first && <a className="secondary" href="#courses">{text.cancel}</a>}
          <button type="submit" className="action" disabled={busy}>
            <Icon name="plus" />{busy ? text.adding : text.addCourse}
          </button>
        </div>
      </form>
    </section>
  )
}
