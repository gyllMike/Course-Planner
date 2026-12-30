export interface Credentials {
  email: string
  password: string
}

export interface Registration extends Credentials {
  nameFirst: string
  nameLast: string
  school: string
  programName: string
  age: number
}

export interface Student {
  name: string
  email: string
  school: string
  programName: string
  age: number
}

export class ApiError extends Error {
  status: number

  constructor(status: number, message: string) {
    super(message)
    this.status = status
  }
}

async function request<T>(path: string, options: RequestInit): Promise<T> {
  const response = await fetch(`/v1/admin/${path}`, {
    signal: AbortSignal.timeout(15000),
    ...options,
  })
  const data = await response.json()
  if (!response.ok) {
    throw new ApiError(response.status, data.error)
  }
  return data
}

export function authenticate(details: Credentials | Registration) {
  const action = 'nameFirst' in details ? 'register' : 'login'
  return request<{ controlUserSessionId: string }>(`auth/${action}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(details),
  })
}

export function getStudent(controlUserSessionId: string, signal: AbortSignal) {
  return request<{ user: Student }>('studentuser/details', {
    headers: { controlUserSessionId },
    signal: AbortSignal.any([signal, AbortSignal.timeout(15000)]),
  })
}

export function logOut(controlUserSessionId: string) {
  return request('auth/logout', {
    method: 'POST',
    headers: { controlUserSessionId },
  })
}
