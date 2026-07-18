import { useEffect, useId, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import {
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  ChevronDown,
  ChevronRight,
  Inbox,
  Search,
  SlidersHorizontal,
  X,
} from 'lucide-react'

import {
  useApplicants,
  useApplicationStatuses,
  useCountries,
  useExperienceLevels,
  useTracks,
} from '@/hooks/queries'
import {
  PAGE_SIZE,
  useApplicantFilters,
  type ApplicantFilters,
} from '@/hooks/useApplicantFilters'
import { useDebouncedValue } from '@/hooks/useDebouncedValue'
import { formatDate, TRACK_LABELS } from '@/lib/format'
import type { ReferenceOption, SortBy } from '@/lib/types'
import { EmptyState } from '@/components/ui/EmptyState'
import { ErrorState } from '@/components/ui/ErrorState'
import { Pagination } from '@/components/ui/Pagination'
import { StatusBadge } from '@/components/ui/StatusBadge'

const SORTABLE_COLUMNS: { field: SortBy; label: string; cellClass?: string }[] = [
  { field: 'fullName', label: 'Applicant' },
  { field: 'track', label: 'Track', cellClass: 'hidden md:table-cell' },
  { field: 'status', label: 'Status' },
  { field: 'applicationDate', label: 'Applied', cellClass: 'hidden lg:table-cell' },
]

function FilterSelect({
  label,
  value,
  options,
  loading,
  onChange,
}: {
  label: string
  value: string
  options: ReferenceOption[] | undefined
  loading: boolean
  onChange: (value: string) => void
}) {
  const id = useId()
  return (
    <div>
      <label htmlFor={id} className="mb-1 block text-xs font-medium text-slate-600">
        {label}
      </label>
      <select
        id={id}
        value={value}
        disabled={loading}
        onChange={(e) => onChange(e.target.value)}
        className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 disabled:opacity-60"
      >
        <option value="">All</option>
        {options?.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </div>
  )
}

function SortHeader({
  field,
  label,
  filters,
  onSort,
  className = '',
}: {
  field: SortBy
  label: string
  filters: ApplicantFilters
  onSort: (field: SortBy) => void
  className?: string
}) {
  const isActive = filters.sortBy === field
  const direction = isActive ? filters.sortOrder : undefined
  return (
    <th
      scope="col"
      aria-sort={isActive ? (direction === 'asc' ? 'ascending' : 'descending') : undefined}
      className={`px-4 py-3 text-left ${className}`}
    >
      <button
        type="button"
        onClick={() => onSort(field)}
        className={[
          'inline-flex items-center gap-1.5 text-xs font-semibold tracking-wide uppercase transition',
          isActive ? 'text-brand-700' : 'text-slate-500 hover:text-slate-800',
        ].join(' ')}
      >
        {label}
        {isActive ? (
          direction === 'asc' ? (
            <ArrowUp className="size-3.5" aria-hidden />
          ) : (
            <ArrowDown className="size-3.5" aria-hidden />
          )
        ) : (
          <ArrowUpDown className="size-3.5 opacity-50" aria-hidden />
        )}
      </button>
    </th>
  )
}

function ListSkeleton() {
  return (
    <div className="space-y-2" aria-hidden>
      {Array.from({ length: PAGE_SIZE }, (_, i) => (
        <div key={i} className="skeleton h-[72px] sm:h-14" />
      ))}
    </div>
  )
}

export function ApplicantsPage() {
  const navigate = useNavigate()
  const { filters, update, clearAll, hasActiveFilters } = useApplicantFilters()
  const [filtersOpen, setFiltersOpen] = useState(false)
  const [demoParams] = useSearchParams()

  // The input owns its value locally (so no keystroke is ever dropped by the
  // URL round-trip); the debounced value is committed to the URL, and the URL
  // stays the single source of truth for the actual query.
  const [searchInput, setSearchInput] = useState(filters.search)
  const debouncedSearch = useDebouncedValue(searchInput)

  useEffect(() => {
    if (debouncedSearch !== filters.search) update({ search: debouncedSearch })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debouncedSearch])

  // Sync the input when the URL changes from elsewhere (clear-all, back button).
  useEffect(() => {
    if (filters.search !== debouncedSearch) setSearchInput(filters.search)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filters.search])

  const applicantsQuery = useApplicants({
    page: filters.page,
    limit: PAGE_SIZE,
    search: filters.search.trim() || undefined,
    status: filters.status || undefined,
    track: filters.track || undefined,
    country: filters.country || undefined,
    experienceLevel: filters.experienceLevel || undefined,
    sortBy: filters.sortBy,
    sortOrder: filters.sortOrder,
    // Demo passthroughs from the API docs: append ?simulateError=true or
    // ?delay=2000 to this page's URL to showcase the error/loading states.
    simulateError: demoParams.get('simulateError') === 'true' || undefined,
    delay: demoParams.has('delay') ? Number(demoParams.get('delay')) || undefined : undefined,
  })

  const statusesQuery = useApplicationStatuses()
  const tracksQuery = useTracks()
  const countriesQuery = useCountries()
  const experienceQuery = useExperienceLevels()

  const { data, isPending, isError, error, refetch, isRefetching, isPlaceholderData } =
    applicantsQuery

  function handleSort(field: SortBy) {
    if (filters.sortBy === field) {
      update({ sortOrder: filters.sortOrder === 'asc' ? 'desc' : 'asc' })
    } else {
      update({ sortBy: field, sortOrder: field === 'applicationDate' ? 'desc' : 'asc' })
    }
  }

  const activeFilterCount = [
    filters.status,
    filters.track,
    filters.country,
    filters.experienceLevel,
  ].filter(Boolean).length

  return (
    <div className="space-y-5">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">Applicants</h1>
          <p className="mt-1 text-sm text-slate-500">
            Search, filter, and manage internship applications.
          </p>
        </div>
      </header>

      {/* Search + filter controls */}
      <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="flex gap-2">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-slate-400" aria-hidden />
            <input
              type="search"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search by name or email…"
              aria-label="Search applicants by name or email"
              className="w-full rounded-lg border border-slate-300 bg-white py-2 pr-3 pl-9 text-sm text-slate-900 placeholder:text-slate-400 focus:border-brand-500"
            />
          </div>
          <button
            type="button"
            onClick={() => setFiltersOpen((open) => !open)}
            aria-expanded={filtersOpen}
            className={[
              'inline-flex shrink-0 items-center gap-2 rounded-lg border px-3 py-2 text-sm font-medium transition',
              filtersOpen || activeFilterCount > 0
                ? 'border-brand-300 bg-brand-50 text-brand-700'
                : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50',
            ].join(' ')}
          >
            <SlidersHorizontal className="size-4" aria-hidden />
            <span className="hidden sm:inline">Filters</span>
            {activeFilterCount > 0 && (
              <span className="flex size-5 items-center justify-center rounded-full bg-brand-600 text-[11px] font-semibold text-white">
                {activeFilterCount}
              </span>
            )}
            <ChevronDown
              className={`size-4 transition-transform ${filtersOpen ? 'rotate-180' : ''}`}
              aria-hidden
            />
          </button>
        </div>

        {filtersOpen && (
          <div className="mt-4 grid grid-cols-1 gap-3 border-t border-slate-100 pt-4 sm:grid-cols-2 lg:grid-cols-4">
            <FilterSelect
              label="Status"
              value={filters.status}
              options={statusesQuery.data?.data}
              loading={statusesQuery.isPending}
              onChange={(status) => update({ status: status as ApplicantFilters['status'] })}
            />
            <FilterSelect
              label="Track"
              value={filters.track}
              options={tracksQuery.data?.data}
              loading={tracksQuery.isPending}
              onChange={(track) => update({ track: track as ApplicantFilters['track'] })}
            />
            <FilterSelect
              label="Country"
              value={filters.country}
              options={countriesQuery.data?.data}
              loading={countriesQuery.isPending}
              onChange={(country) => update({ country })}
            />
            <FilterSelect
              label="Experience level"
              value={filters.experienceLevel}
              options={experienceQuery.data?.data}
              loading={experienceQuery.isPending}
              onChange={(level) =>
                update({ experienceLevel: level as ApplicantFilters['experienceLevel'] })
              }
            />
            {/* Sorting control for small screens (the table headers handle it on larger ones) */}
            <div className="sm:hidden">
              <label htmlFor="mobile-sort" className="mb-1 block text-xs font-medium text-slate-600">
                Sort by
              </label>
              <select
                id="mobile-sort"
                value={`${filters.sortBy}:${filters.sortOrder}`}
                onChange={(e) => {
                  const [sortBy, sortOrder] = e.target.value.split(':') as [
                    ApplicantFilters['sortBy'],
                    ApplicantFilters['sortOrder'],
                  ]
                  update({ sortBy, sortOrder })
                }}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
              >
                <option value="applicationDate:desc">Newest first</option>
                <option value="applicationDate:asc">Oldest first</option>
                <option value="fullName:asc">Name (A–Z)</option>
                <option value="fullName:desc">Name (Z–A)</option>
                <option value="status:asc">Status (A–Z)</option>
                <option value="track:asc">Track (A–Z)</option>
              </select>
            </div>
          </div>
        )}

        {hasActiveFilters && (
          <div className="mt-3 flex justify-end">
            <button
              type="button"
              onClick={clearAll}
              className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-500 transition hover:text-slate-800"
            >
              <X className="size-3.5" aria-hidden />
              Clear all filters
            </button>
          </div>
        )}
      </div>

      {/* Results */}
      {isPending ? (
        <>
          <p role="status" className="sr-only">
            Loading applicants
          </p>
          <ListSkeleton />
        </>
      ) : isError ? (
        <ErrorState
          title="Could not load applicants"
          message={error.message}
          onRetry={() => refetch()}
          retrying={isRefetching}
        />
      ) : data.data.length === 0 ? (
        <EmptyState
          icon={hasActiveFilters ? Search : Inbox}
          title={hasActiveFilters ? 'No applicants match your filters' : 'No applicants yet'}
          message={
            hasActiveFilters
              ? 'Try adjusting your search or removing some filters.'
              : 'New internship applications will appear here as they arrive.'
          }
          action={hasActiveFilters ? { label: 'Clear all filters', onClick: clearAll } : undefined}
        />
      ) : (
        <div
          className={`space-y-4 transition-opacity ${isPlaceholderData ? 'pointer-events-none opacity-60' : ''}`}
          aria-busy={isPlaceholderData}
        >
          {/* Desktop / tablet table */}
          <div className="hidden overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm sm:block">
            <table className="w-full text-sm">
              <thead className="border-b border-slate-200 bg-slate-50">
                <tr>
                  {SORTABLE_COLUMNS.map(({ field, label, cellClass }) => (
                    <SortHeader
                      key={field}
                      field={field}
                      label={label}
                      filters={filters}
                      onSort={handleSort}
                      className={cellClass ?? ''}
                    />
                  ))}
                  <th scope="col" className="hidden px-4 py-3 text-left text-xs font-semibold tracking-wide text-slate-500 uppercase xl:table-cell">
                    Country
                  </th>
                  <th scope="col" className="px-4 py-3">
                    <span className="sr-only">View</span>
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {data.data.map((applicant) => (
                  <tr
                    key={applicant.id}
                    onClick={() => navigate(`/applicants/${applicant.id}`)}
                    className="cursor-pointer transition hover:bg-slate-50"
                  >
                    <td className="px-4 py-3">
                      <Link
                        to={`/applicants/${applicant.id}`}
                        onClick={(e) => e.stopPropagation()}
                        className="font-medium text-slate-900 hover:text-brand-700"
                      >
                        {applicant.fullName}
                      </Link>
                      <p className="text-xs text-slate-500">{applicant.email}</p>
                    </td>
                    <td className="hidden px-4 py-3 text-slate-600 md:table-cell">
                      {TRACK_LABELS[applicant.track]}
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge status={applicant.status} />
                    </td>
                    <td className="hidden px-4 py-3 text-slate-600 lg:table-cell">
                      {formatDate(applicant.applicationDate)}
                    </td>
                    <td className="hidden px-4 py-3 text-slate-600 xl:table-cell">
                      {applicant.country}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <ChevronRight className="ml-auto size-4 text-slate-400" aria-hidden />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile cards */}
          <ul className="space-y-2 sm:hidden">
            {data.data.map((applicant) => (
              <li key={applicant.id}>
                <Link
                  to={`/applicants/${applicant.id}`}
                  className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm transition active:bg-slate-50"
                >
                  <div className="min-w-0">
                    <p className="truncate font-medium text-slate-900">{applicant.fullName}</p>
                    <p className="truncate text-xs text-slate-500">{applicant.email}</p>
                    <p className="mt-1.5 text-xs text-slate-500">
                      {TRACK_LABELS[applicant.track]} · {formatDate(applicant.applicationDate)}
                    </p>
                  </div>
                  <div className="flex shrink-0 items-center gap-2">
                    <StatusBadge status={applicant.status} />
                    <ChevronRight className="size-4 text-slate-400" aria-hidden />
                  </div>
                </Link>
              </li>
            ))}
          </ul>

          <Pagination meta={data.meta} onPageChange={(page) => update({ page })} />
        </div>
      )}
    </div>
  )
}
