export class ApiError extends Error {
  status: number

  constructor(status: number, message: string) {
    super(message)
    this.status = status
  }
}

export async function request<T>(path: string, options: RequestInit): Promise<T> {
  const timeout = AbortSignal.timeout(15000)
  const signal = options.signal ? AbortSignal.any([options.signal, timeout]) : timeout
  const response = await fetch(`/v1/admin/${path}`, { ...options, signal })
  const data = await response.json()
  if (!response.ok) throw new ApiError(response.status, data.error)
  return data
}

export function sessionExpired(error: unknown) {
  return error instanceof ApiError && error.status === 401
}
