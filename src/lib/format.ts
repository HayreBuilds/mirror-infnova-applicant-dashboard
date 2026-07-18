import type { ApplicantStatus, ExperienceLevel, Track } from './types'

export const STATUS_LABELS: Record<ApplicantStatus, string> = {
  pending: 'Pending',
  shortlisted: 'Shortlisted',
  accepted: 'Accepted',
  rejected: 'Rejected',
}

export const TRACK_LABELS: Record<Track, string> = {
  frontend: 'Frontend',
  backend: 'Backend',
  'ui-ux': 'UI/UX',
  'data-analytics': 'Data Analytics',
  mobile: 'Mobile',
}

export const EXPERIENCE_LABELS: Record<ExperienceLevel, string> = {
  beginner: 'Beginner',
  intermediate: 'Intermediate',
  advanced: 'Advanced',
}

/** Badge palettes keyed by status — consistent everywhere a status appears. */
export const STATUS_STYLES: Record<ApplicantStatus, string> = {
  pending: 'bg-amber-50 text-amber-700 ring-amber-600/20',
  shortlisted: 'bg-sky-50 text-sky-700 ring-sky-600/20',
  accepted: 'bg-emerald-50 text-emerald-700 ring-emerald-600/20',
  rejected: 'bg-rose-50 text-rose-700 ring-rose-600/20',
}

/** Solid accent used by the dashboard distribution bars. */
export const STATUS_BAR_COLORS: Record<ApplicantStatus, string> = {
  pending: 'bg-amber-400',
  shortlisted: 'bg-sky-500',
  accepted: 'bg-emerald-500',
  rejected: 'bg-rose-500',
}

const dateFormatter = new Intl.DateTimeFormat('en-GB', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
})

const dateTimeFormatter = new Intl.DateTimeFormat('en-GB', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
})

export function formatDate(iso: string) {
  const date = new Date(iso)
  return Number.isNaN(date.getTime()) ? '—' : dateFormatter.format(date)
}

export function formatDateTime(iso: string) {
  const date = new Date(iso)
  return Number.isNaN(date.getTime()) ? '—' : dateTimeFormatter.format(date)
}

export function initialsOf(fullName: string) {
  return fullName
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]!.toUpperCase())
    .join('')
}
