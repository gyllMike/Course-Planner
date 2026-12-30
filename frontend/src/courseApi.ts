import { request } from './api'

export interface CourseSummary {
  courseId: number
  courseCode: string
  courseName: string
  courseCredit: number
  finalGrade: number | null
}

export interface Course extends CourseSummary {
  courseDescription: string
  courseRequirement: string
}

export type NewCourse = Omit<Course, 'courseId'>

export function listCourses(controlUserSessionId: string, signal: AbortSignal) {
  return request<{ courses: CourseSummary[] }>('courses/list', {
    headers: { controlUserSessionId },
    signal,
  })
}

export function getCourse(controlUserSessionId: string, courseId: number, signal: AbortSignal) {
  return request<{ courses: Course }>(`courses/${courseId}`, {
    headers: { controlUserSessionId },
    signal,
  })
}

export function createCourse(controlUserSessionId: string, course: NewCourse) {
  return request<{ courseId: number }>('courses/create', {
    method: 'POST',
    headers: { controlUserSessionId, 'Content-Type': 'application/json' },
    body: JSON.stringify(course),
  })
}
