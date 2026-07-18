import { useCallback, useMemo } from 'react'
import { useSearchParams } from 'react-router-dom'

import type {
  ApplicantStatus,
  ExperienceLevel,
  SortBy,
  SortOrder,
  Track,
} from '@/lib/types'

const STATUSES: ApplicantStatus[] = ['pending', 'shortlisted', 'accepted', 'rejected']
const TRACKS: Track[] = ['frontend', 'backend', 'ui-ux', 'data-analytics', 'mobile']
const EXPERIENCE_LEVELS: ExperienceLevel[] = ['beginner', 'intermediate', 'advanced']
const SORT_FIELDS: SortBy[] = ['fullName', 'email', 'applicationDate', 'status', 'track']

export const DEFAULT_SORT_BY: SortBy = 'applicationDate'
export const DEFAULT_SORT_ORDER: SortOrder = 'desc'
export const PAGE_SIZE = 10

export interface ApplicantFilters {
  page: number
  search: string
  status: ApplicantStatus | ''
  track: Track | ''
  country: string
  experienceLevel: ExperienceLevel | ''
  sortBy: SortBy
  sortOrder: SortOrder
}

function parseEnum<T extends string>(value: string | null, allowed: readonly T[]): T | '' {
  return value && (allowed as readonly string[]).includes(value) ? (value as T) : ''
}

/**
 * Filter/sort/page state lives in the URL, so views are shareable,
 * survive refreshes, and the browser back button works as expected.
 */
export function useApplicantFilters() {
  const [searchParams, setSearchParams] = useSearchParams()

  const filters = useMemo<ApplicantFilters>(() => {
    const pageRaw = Number.parseInt(searchParams.get('page') ?? '1', 10)
    const sortBy = parseEnum(searchParams.get('sortBy'), SORT_FIELDS)
    const sortOrder = searchParams.get('sortOrder')
    return {
      page: Number.isFinite(pageRaw) && pageRaw >= 1 ? pageRaw : 1,
      search: searchParams.get('search') ?? '',
      status: parseEnum(searchParams.get('status'), STATUSES),
      track: parseEnum(searchParams.get('track'), TRACKS),
      country: searchParams.get('country') ?? '',
      experienceLevel: parseEnum(searchParams.get('experienceLevel'), EXPERIENCE_LEVELS),
      sortBy: sortBy === '' ? DEFAULT_SORT_BY : sortBy,
      sortOrder: sortOrder === 'asc' || sortOrder === 'desc' ? sortOrder : DEFAULT_SORT_ORDER,
    }
  }, [searchParams])

  const update = useCallback(
    (changes: Partial<ApplicantFilters>) => {
      setSearchParams(
        (previous) => {
          const next = new URLSearchParams(previous)
          // Any change other than the page itself must reset pagination.
          const resetPage = !('page' in changes)

          for (const [key, value] of Object.entries(changes)) {
            if (value === '' || value === undefined) next.delete(key)
            else next.set(key, String(value))
          }
          if (resetPage) next.delete('page')

          // Keep URLs clean: drop values that equal the defaults.
          if (next.get('page') === '1') next.delete('page')
          if (next.get('sortBy') === DEFAULT_SORT_BY && next.get('sortOrder') === DEFAULT_SORT_ORDER) {
            next.delete('sortBy')
            next.delete('sortOrder')
          }
          return next
        },
        { replace: true },
      )
    },
    [setSearchParams],
  )

  const clearAll = useCallback(() => setSearchParams({}, { replace: true }), [setSearchParams])

  const hasActiveFilters =
    filters.search !== '' ||
    filters.status !== '' ||
    filters.track !== '' ||
    filters.country !== '' ||
    filters.experienceLevel !== ''

  return { filters, update, clearAll, hasActiveFilters }
}
