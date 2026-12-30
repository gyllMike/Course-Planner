import { useEffect, useState, type SubmitEvent } from 'react'
import { ApiError, authenticate, type Registration } from './auth'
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

interface AuthFormProps {
  register: boolean
  text: Labels
  expired: boolean
  onSuccess: (id: string) => void
}

export default function AuthForm({ register, text, expired, onSuccess }: AuthFormProps) {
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
    const credentials = { email: read('email'), password: String(data.get('password')) }
    const details = register ? {
      ...credentials,
      nameFirst: read('nameFirst'),
      nameLast: read('nameLast'),
      school: read('school'),
      programName: read('programName'),
      age: Number(read('age')),
    } : credentials

    setIssue(null)
    setBusy(true)
    try {
      const { controlUserSessionId } = await authenticate(details)
      onSuccess(controlUserSessionId)
    } catch (error) {
      if (!(error instanceof ApiError) || error.status !== 400) {
        setIssue({ message: 'unavailable' })
      } else if (!register) {
        setIssue({ message: 'invalidLogin' })
      } else if (error.message === 'Invalid email') {
        setIssue({ field: 'email', message: 'emailInUse' })
      } else {
        setIssue({ message: 'invalidRegistration' })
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
    <section className={register ? 'panel registration' : 'panel'} aria-labelledby="heading">
      <h1 id="heading">{register ? text.register : text.welcome}</h1>
      <form method="post" noValidate onSubmit={submit} onInput={() => setIssue(null)} aria-busy={busy}>
        <fieldset disabled={busy}>
          {register && (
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
          {field('email', 'you@example.com', 'username')}
          {field('password', register ? text.createPassword : text.enterPassword,
            register ? 'new-password' : 'current-password')}
        </fieldset>
        {issue && !issue.field && <p className="error" role="alert">{text[issue.message]}</p>}
        <button className="primary" type="submit" disabled={busy}>
          {register ? (busy ? text.registering : text.register) : (busy ? text.loggingIn : text.logIn)}
          {!busy && <Icon name="arrow" />}
        </button>
      </form>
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
