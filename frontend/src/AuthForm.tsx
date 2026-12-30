import { useEffect, useState, type SubmitEvent } from 'react'
import { ApiError, sessionExpired } from './api'
import { authenticate, updateStudent, type Registration, type Student } from './auth'
import type { Labels } from './labels'
import Icon from './Icon'

type Field = keyof Registration
type Issue = { field?: Field, message: keyof Labels }

function validate(input: HTMLInputElement): keyof Labels | undefined {
  const value = input.name === 'password' ? input.value : input.value.trim()
  if (!value) return 'required'
  if (input.type === 'email' && (!input.validity.valid || !/@.+\..+/.test(value))) {
    return 'invalidEmail'
  }
  if (input.type === 'number' && !input.validity.valid) return 'invalidAge'
  if (input.autocomplete === 'new-password' &&
    (value.length < 8 || !/[a-z]/i.test(value) || !/\d/.test(value))) {
    return 'passwordHint'
  }
  if (['nameFirst', 'nameLast'].includes(input.name) && (value.length < 2 || value.length > 20)) {
    return 'nameLength'
  }
  if (input.name === 'school' && (value.length < 2 || value.length > 50)) return 'schoolLength'
  if (input.name === 'programName' && value.length > 20) return 'programLength'
  if (['nameLast', 'school', 'programName'].includes(input.name) && !/^[A-Za-z' -]+$/.test(value)) {
    return 'letters'
  }
}

interface EditProps {
  id: string
  student: Student
  text: Labels
  onSave: (student: Student) => void
  onExpired: () => void
}

interface AuthProps {
  text: Labels
  mode: 'login' | 'register'
  expired: boolean
  onSuccess: (id: string) => void
}

type StudentFormProps = AuthProps | (EditProps & { mode: 'edit' })

function StudentForm(props: StudentFormProps) {
  const { text, mode } = props
  const register = mode === 'register'
  const editing = mode === 'edit'
  const expired = !editing && props.expired
  const [showPassword, setShowPassword] = useState(false)
  const [busy, setBusy] = useState(false)
  const [issue, setIssue] = useState<Issue | null>(expired ? { message: 'expired' } : null)

  useEffect(() => {
    if (issue?.field) document.getElementById(issue.field)?.focus()
  }, [issue])

  async function submit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    if (busy) return
    const form = event.currentTarget
    for (const input of form.querySelectorAll('input')) {
      const message = validate(input)
      if (message) {
        setIssue({ field: input.name as Field, message })
        return
      }
    }

    const data = new FormData(form)
    const read = (name: Field) => String(data.get(name)).trim()
    const email = read('email')
    const profile = (): Student => ({
      email,
      nameFirst: read('nameFirst'),
      nameLast: read('nameLast'),
      school: read('school'),
      programName: read('programName'),
      age: Number(read('age')),
    })

    setIssue(null)
    setBusy(true)
    try {
      if (editing) {
        const student = profile()
        await updateStudent(props.id, student)
        props.onSave(student)
      } else {
        const password = String(data.get('password'))
        const details = register ? { ...profile(), password } : { email, password }
        const { controlUserSessionId } = await authenticate(details)
        props.onSuccess(controlUserSessionId)
      }
    } catch (error) {
      if (editing && sessionExpired(error)) {
        props.onExpired()
      } else if (!(error instanceof ApiError) || error.status !== 400) {
        setIssue({ message: 'unavailable' })
      } else if (mode === 'login') {
        setIssue({ message: 'invalidLogin' })
      } else if (/email/i.test(error.message)) {
        setIssue({ field: 'email', message: editing ? 'emailUnavailable' : 'emailInUse' })
      } else {
        setIssue({ message: editing ? 'profileFailed' : 'invalidRegistration' })
      }
    } finally {
      setBusy(false)
    }
  }

  function field(name: Field, placeholder: string, autoComplete?: string) {
    const password = name === 'password'
    const showHint = password && register
    const invalid = issue?.field === name
    const type = password && !showPassword ? 'password'
      : name === 'email' ? 'email' : name === 'age' ? 'number' : 'text'

    return (
      <div className="field">
        <label htmlFor={name}>{text[name]}</label>
        <div className="input-box">
          {name === 'email' && <Icon name="email" />}
          {password && <Icon name="lock" />}
          <input id={name} name={name} type={type} required autoComplete={autoComplete}
            defaultValue={editing && name !== 'password' ? props.student[name] : undefined}
            min={name === 'age' ? 0 : undefined} placeholder={placeholder}
            aria-invalid={invalid}
            aria-describedby={invalid ? 'field-error' : showHint ? 'password-hint' : undefined} />
          {password && (
            <button className="reveal" type="button" onClick={() => setShowPassword(!showPassword)}
              aria-label={showPassword ? text.hidePassword : text.showPassword}>
              <Icon name={showPassword ? 'eyeOff' : 'eye'} />
            </button>
          )}
        </div>
        {invalid ? <p className="error" id="field-error" role="alert">{text[issue.message]}</p>
          : showHint && <p id="password-hint">{text.passwordHint}</p>}
      </div>
    )
  }

  return (
    <form method="post" noValidate onSubmit={submit} onInput={() => setIssue(null)} aria-busy={busy}>
      <fieldset disabled={busy}>
        {mode !== 'login' && (
          <>
            <div className="pair">
              {field('nameFirst', 'Alex', 'given-name')}
              {field('nameLast', 'Chen', 'family-name')}
            </div>
            {field('school', 'University of Sydney', 'organization')}
            <div className="pair studies">
              {field('programName', 'Computer Science')}
              {field('age', '20')}
            </div>
          </>
        )}
        {field('email', 'you@example.com', editing ? 'email' : 'username')}
        {!editing && field('password', register ? text.createPassword : text.enterPassword,
          register ? 'new-password' : 'current-password')}
      </fieldset>
      {issue && !issue.field && <p className="error" role="alert">{text[issue.message]}</p>}
      {editing ? (
        <div className="form-actions">
          <a className="secondary" href="#me">{text.cancel}</a>
          <button className="action" type="submit" disabled={busy}>{busy ? text.saving : text.save}</button>
        </div>
      ) : <button className="primary" type="submit" disabled={busy}>
        {register ? (busy ? text.registering : text.register) : (busy ? text.loggingIn : text.logIn)}
        {!busy && <Icon name="arrow" />}
      </button>}
    </form>
  )
}

export function EditStudentForm(props: EditProps) {
  return <StudentForm mode="edit" {...props} />
}

export default function AuthForm(props: AuthProps) {
  const { text, mode } = props
  const register = mode === 'register'
  return (
    <section className={register ? 'panel registration' : 'panel'} aria-labelledby="heading">
      <h1 id="heading">{register ? text.register : text.welcome}</h1>
      <StudentForm {...props} />
      <p className="switch">
        {register ? text.existingAccount : text.newAccount}{' '}
        {register ? <a href="/">{text.logIn}</a> : (
          <a href="/register" target="_blank" rel="noopener" title={text.newWindow}>
            {text.signUp}<Icon name="external" />
          </a>
        )}
      </p>
    </section>
  )
}
