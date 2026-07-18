import type {
  Applicant,
  ApplicantListParams,
  ApplicantStatus,
  ApplicantSummary,
  DashboardSummary,
  LoginResponse,
  PaginatedApplicants,
  ReferenceList,
  User,
} from './types'

export const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL ?? 'https://infnova-intern.vercel.app/api'

/** Typed error thrown for every non-2xx API response. */
export class ApiError extends Error {
  readonly statusCode: number
  readonly errorLabel: string
  readonly fieldErrors?: Record<string, string[]>

  constructor(
    statusCode: number,
    message: string,
    errorLabel = 'Error',
    fieldErrors?: Record<string, string[]>,
  ) {
    super(message)
    this.name = 'ApiError'
    this.statusCode = statusCode
    this.errorLabel = errorLabel
    this.fieldErrors = fieldErrors
  }

  get isUnauthorized() {
    return this.statusCode === 401
  }
}

type SessionExpiredListener = () => void

let sessionExpiredListener: SessionExpiredListener | null = null

/**
 * The auth provider registers here so any 401 from a protected request
 * (an expired/invalid token) transitions the app into the expired-session
 * state, regardless of which screen triggered it.
 */
export function onSessionExpired(listener: SessionExpiredListener) {
  sessionExpiredListener = listener
  return () => {
    if (sessionExpiredListener === listener) sessionExpiredListener = null
  }
}

let accessToken: string | null = null

export function setAccessToken(token: string | null) {
  accessToken = token
}

interface RequestOptions {
  method?: 'GET' | 'POST' | 'PATCH'
  body?: unknown
  /** Login must not trigger the global expired-session handler on a 401. */
  skipAuth?: boolean
  signal?: AbortSignal
}

async function request<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const { method = 'GET', body, skipAuth = false, signal } = options

  const headers: Record<string, string> = {}
  if (body !== undefined) headers['Content-Type'] = 'application/json'
  if (!skipAuth && accessToken) headers.Authorization = `Bearer ${accessToken}`

  let response: Response
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
      signal,
    })
  } catch (error) {
    if (error instanceof DOMException && error.name === 'AbortError') throw error
    throw new ApiError(0, 'Unable to reach the server. Check your connection and try again.', 'Network Error')
  }

  if (response.status === 204) return undefined as T

  let payload: unknown = null
  try {
    payload = await response.json()
  } catch {
    // Non-JSON body (e.g. gateway error page) — fall through to status handling.
  }

  if (!response.ok) {
    const data = (payload ?? {}) as {
      message?: string
      error?: string
      errors?: Record<string, string[]>
    }
    const apiError = new ApiError(
      response.status,
      data.message ?? `Request failed with status ${response.status}.`,
      data.error ?? response.statusText,
      data.errors,
    )
    if (apiError.isUnauthorized && !skipAuth) {
      sessionExpiredListener?.()
    }
    throw apiError
  }

  return payload as T
}

function buildQuery(params: Record<string, string | number | boolean | undefined>) {
  const query = new URLSearchParams()
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== '') query.set(key, String(value))
  }
  const qs = query.toString()
  return qs ? `?${qs}` : ''
}

/* ---------------------------------- Auth --------------------------------- */

export function login(email: string, password: string) {
  return request<LoginResponse>('/auth/login', {
    method: 'POST',
    body: { email, password },
    skipAuth: true,
  })
}

export function getCurrentUser() {
  return request<User>('/auth/me')
}

export function logout() {
  return request<void>('/auth/logout', { method: 'POST' })
}

/* ------------------------------- Applicants ------------------------------ */

export function getApplicants(params: ApplicantListParams = {}, signal?: AbortSignal) {
  return request<PaginatedApplicants>(`/applicants${buildQuery({ ...params })}`, { signal })
}

export function getApplicant(id: string, signal?: AbortSignal) {
  return request<Applicant>(`/applicants/${encodeURIComponent(id)}`, { signal })
}

export function updateApplicantStatus(id: string, status: ApplicantStatus) {
  return request<ApplicantSummary>(`/applicants/${encodeURIComponent(id)}/status`, {
    method: 'PATCH',
    body: { status },
  })
}

export function updateApplicantNotes(id: string, notes: string | null) {
  return request<{ id: string; notes: string | null; updatedAt: string }>(
    `/applicants/${encodeURIComponent(id)}/notes`,
    { method: 'PATCH', body: { notes } },
  )
}

/* -------------------------------- Dashboard ------------------------------ */

export function getDashboardSummary(signal?: AbortSignal) {
  return request<DashboardSummary>('/dashboard/summary', { signal })
}

/* ----------------------------- Reference data ---------------------------- */

export function getTracks(signal?: AbortSignal) {
  return request<ReferenceList>('/tracks', { signal })
}

export function getApplicationStatuses(signal?: AbortSignal) {
  return request<ReferenceList>('/application-statuses', { signal })
}

export function getCountries(signal?: AbortSignal) {
  return request<ReferenceList>('/countries', { signal })
}

export function getExperienceLevels(signal?: AbortSignal) {
  return request<ReferenceList>('/experience-levels', { signal })
}
