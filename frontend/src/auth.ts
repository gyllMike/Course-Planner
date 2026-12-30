import { request } from './api'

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

export type Student = Omit<Registration, 'password'>

export function authenticate(details: Credentials | Registration) {
  const action = 'nameFirst' in details ? 'register' : 'login'
  return request<{ controlUserSessionId: string }>(`auth/${action}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(details),
  })
}

export function getStudent(controlUserSessionId: string, signal: AbortSignal) {
  return request<{ user: Student }>('studentuser/details?includeNameParts=true', {
    headers: { controlUserSessionId },
    signal,
  })
}

export function updateStudent(controlUserSessionId: string, details: Student) {
  return request('studentuser/details', {
    method: 'PUT',
    headers: { controlUserSessionId, 'Content-Type': 'application/json' },
    body: JSON.stringify(details),
  })
}

export function logOut(controlUserSessionId: string) {
  return request('auth/logout', {
    method: 'POST',
    headers: { controlUserSessionId },
  })
}
