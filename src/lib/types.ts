/** Domain types mirroring the INFNOVA challenge API (see /api/docs). */

export type Track =
  | 'frontend'
  | 'backend'
  | 'ui-ux'
  | 'data-analytics'
  | 'mobile'

export type ApplicantStatus =
  | 'pending'
  | 'shortlisted'
  | 'accepted'
  | 'rejected'

export type ExperienceLevel = 'beginner' | 'intermediate' | 'advanced'

export interface User {
  id: string
  fullName: string
  email: string
  role: string
}

export interface LoginResponse {
  accessToken: string
  tokenType: string
  expiresIn: number
  user: User
}

export interface ApplicantSummary {
  id: string
  fullName: string
  email: string
  country: string
  track: Track
  status: ApplicantStatus
  applicationDate: string
}

export interface Applicant extends ApplicantSummary {
  phoneNumber: string
  skills: string[]
  experienceLevel: ExperienceLevel
  portfolioUrl: string | null
  githubUrl: string | null
  linkedInUrl: string | null
  motivation: string | null
  notes: string | null
  updatedAt: string
}

export interface PaginationMeta {
  page: number
  limit: number
  total: number
  totalPages: number
}

export interface PaginatedApplicants {
  data: ApplicantSummary[]
  meta: PaginationMeta
}

export interface DashboardSummary {
  totalApplicants: number
  byStatus: Record<ApplicantStatus, number>
  byTrack: Record<Track, number>
}

export interface ReferenceOption {
  value: string
  label: string
}

export interface ReferenceList {
  data: ReferenceOption[]
}

export type SortBy = 'fullName' | 'email' | 'applicationDate' | 'status' | 'track'
export type SortOrder = 'asc' | 'desc'

export interface ApplicantListParams {
  page?: number
  limit?: number
  search?: string
  status?: ApplicantStatus
  track?: Track
  country?: string
  experienceLevel?: ExperienceLevel
  sortBy?: SortBy
  sortOrder?: SortOrder
  /** Demo helpers exposed by the API for showcasing UI states. */
  simulateError?: boolean
  delay?: number
}
