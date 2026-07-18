import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import {
  ArrowLeft,
  Briefcase,
  Calendar,
  Check,
  Code2,
  ExternalLink,
  FileQuestion,
  Globe,
  Mail,
  MapPin,
  Phone,
} from 'lucide-react'

import {
  useApplicant,
  useUpdateApplicantNotes,
  useUpdateApplicantStatus,
} from '@/hooks/queries'
import { ApiError } from '@/lib/api'
import {
  EXPERIENCE_LABELS,
  formatDate,
  formatDateTime,
  initialsOf,
  STATUS_LABELS,
  STATUS_STYLES,
  TRACK_LABELS,
} from '@/lib/format'
import type { Applicant, ApplicantStatus } from '@/lib/types'
import { EmptyState } from '@/components/ui/EmptyState'
import { ErrorState } from '@/components/ui/ErrorState'
import { Spinner } from '@/components/ui/Spinner'
import { StatusBadge } from '@/components/ui/StatusBadge'

const ALL_STATUSES: ApplicantStatus[] = ['pending', 'shortlisted', 'accepted', 'rejected']
const NOTES_MAX_LENGTH = 1000

function DetailSkeleton() {
  return (
    <div className="space-y-4" aria-hidden>
      <div className="skeleton h-36" />
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <div className="skeleton h-64 lg:col-span-2" />
        <div className="skeleton h-64" />
      </div>
    </div>
  )
}

function InfoRow({
  icon: Icon,
  label,
  children,
}: {
  icon: typeof Mail
  label: string
  children: React.ReactNode
}) {
  return (
    <div className="flex items-start gap-3">
      <Icon className="mt-0.5 size-4 shrink-0 text-slate-400" aria-hidden />
      <div className="min-w-0">
        <p className="text-xs text-slate-500">{label}</p>
        <div className="text-sm text-slate-800">{children}</div>
      </div>
    </div>
  )
}

function ProfileLink({ href, label, icon: Icon }: { href: string; label: string; icon: typeof Globe }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-700 transition hover:border-brand-300 hover:text-brand-700"
    >
      <Icon className="size-4" aria-hidden />
      {label}
      <ExternalLink className="size-3 text-slate-400" aria-hidden />
    </a>
  )
}

function StatusUpdater({ applicant }: { applicant: Applicant }) {
  const mutation = useUpdateApplicantStatus(applicant.id)
  const [confirmedStatus, setConfirmedStatus] = useState<ApplicantStatus | null>(null)

  // Show a brief confirmation after a successful change.
  useEffect(() => {
    if (!confirmedStatus) return
    const timer = window.setTimeout(() => setConfirmedStatus(null), 2500)
    return () => window.clearTimeout(timer)
  }, [confirmedStatus])

  function handleChange(status: ApplicantStatus) {
    if (status === applicant.status || mutation.isPending) return
    mutation.mutate(status, { onSuccess: (summary) => setConfirmedStatus(summary.status) })
  }

  return (
    <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-sm font-semibold text-slate-900">Application status</h2>
        {mutation.isPending && <Spinner className="size-4 text-brand-600" />}
        {confirmedStatus && !mutation.isPending && (
          <span role="status" className="inline-flex items-center gap-1 text-xs font-medium text-emerald-600">
            <Check className="size-3.5" aria-hidden /> Saved
          </span>
        )}
      </div>

      <div className="mt-3 grid grid-cols-2 gap-2" role="group" aria-label="Set application status">
        {ALL_STATUSES.map((status) => {
          const isCurrent = applicant.status === status
          return (
            <button
              key={status}
              type="button"
              onClick={() => handleChange(status)}
              disabled={mutation.isPending}
              aria-pressed={isCurrent}
              className={[
                'rounded-lg px-3 py-2.5 text-sm font-medium ring-1 transition ring-inset disabled:opacity-60',
                isCurrent
                  ? `${STATUS_STYLES[status]} ring-2`
                  : 'bg-white text-slate-600 ring-slate-200 hover:bg-slate-50',
              ].join(' ')}
            >
              {STATUS_LABELS[status]}
            </button>
          )
        })}
      </div>

      {mutation.isError && (
        <p role="alert" className="mt-3 text-sm text-rose-600">
          {mutation.error instanceof ApiError
            ? mutation.error.message
            : 'Could not update the status. Please try again.'}
        </p>
      )}
    </section>
  )
}

function NotesEditor({ applicant }: { applicant: Applicant }) {
  const mutation = useUpdateApplicantNotes(applicant.id)
  const [draft, setDraft] = useState(applicant.notes ?? '')
  const [saved, setSaved] = useState(false)

  const isDirty = draft !== (applicant.notes ?? '')
  const remaining = NOTES_MAX_LENGTH - draft.length

  useEffect(() => {
    if (!saved) return
    const timer = window.setTimeout(() => setSaved(false), 2500)
    return () => window.clearTimeout(timer)
  }, [saved])

  function handleSave() {
    if (!isDirty || mutation.isPending) return
    mutation.mutate(draft.trim() === '' ? null : draft.trim(), {
      onSuccess: (result) => {
        setDraft(result.notes ?? '')
        setSaved(true)
      },
    })
  }

  return (
    <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-sm font-semibold text-slate-900">Internal notes</h2>
        {saved && !isDirty && (
          <span role="status" className="inline-flex items-center gap-1 text-xs font-medium text-emerald-600">
            <Check className="size-3.5" aria-hidden /> Saved
          </span>
        )}
      </div>
      <textarea
        value={draft}
        onChange={(e) => setDraft(e.target.value.slice(0, NOTES_MAX_LENGTH))}
        rows={4}
        placeholder="Add notes visible only to the admin team…"
        aria-label="Internal notes"
        className="mt-3 w-full resize-y rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-brand-500"
      />
      <div className="mt-2 flex items-center justify-between gap-2">
        <span className={`text-xs tabular-nums ${remaining < 50 ? 'text-amber-600' : 'text-slate-400'}`}>
          {remaining} characters left
        </span>
        <button
          type="button"
          onClick={handleSave}
          disabled={!isDirty || mutation.isPending}
          className="inline-flex items-center gap-2 rounded-lg bg-brand-600 px-3.5 py-2 text-sm font-medium text-white transition hover:bg-brand-700 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {mutation.isPending && <Spinner className="size-3.5" />}
          {mutation.isPending ? 'Saving…' : 'Save notes'}
        </button>
      </div>
      {mutation.isError && (
        <p role="alert" className="mt-2 text-sm text-rose-600">
          {mutation.error instanceof ApiError
            ? mutation.error.message
            : 'Could not save the notes. Please try again.'}
        </p>
      )}
    </section>
  )
}

export function ApplicantDetailPage() {
  const { id = '' } = useParams()
  const navigate = useNavigate()
  const { data, isPending, isError, error, refetch, isRefetching } = useApplicant(id)

  const notFound = isError && error instanceof ApiError && error.statusCode === 404

  return (
    <div className="space-y-4">
      <button
        type="button"
        onClick={() => navigate(-1)}
        className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-500 transition hover:text-slate-800"
      >
        <ArrowLeft className="size-4" aria-hidden />
        Back to applicants
      </button>

      {isPending ? (
        <>
          <p role="status" className="sr-only">
            Loading applicant details
          </p>
          <DetailSkeleton />
        </>
      ) : notFound ? (
        <EmptyState
          icon={FileQuestion}
          title="Applicant not found"
          message="This applicant does not exist or may have been removed."
          action={{ label: 'Go to applicant list', onClick: () => navigate('/applicants') }}
        />
      ) : isError ? (
        <ErrorState
          title="Could not load this applicant"
          message={error.message}
          onRetry={() => refetch()}
          retrying={isRefetching}
        />
      ) : (
        <>
          {/* Identity header */}
          <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="flex items-center gap-4">
                <div className="flex size-14 shrink-0 items-center justify-center rounded-full bg-brand-100 text-lg font-semibold text-brand-700">
                  {initialsOf(data.fullName)}
                </div>
                <div>
                  <h1 className="text-xl font-semibold tracking-tight text-slate-900">
                    {data.fullName}
                  </h1>
                  <p className="mt-0.5 text-sm text-slate-500">
                    {TRACK_LABELS[data.track]} · {EXPERIENCE_LABELS[data.experienceLevel]}
                  </p>
                </div>
              </div>
              <StatusBadge status={data.status} />
            </div>

            {data.skills.length > 0 && (
              <ul className="mt-4 flex flex-wrap gap-1.5" aria-label="Skills">
                {data.skills.map((skill) => (
                  <li
                    key={skill}
                    className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-600"
                  >
                    {skill}
                  </li>
                ))}
              </ul>
            )}
          </section>

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
            <div className="space-y-4 lg:col-span-2">
              {/* Contact & application info */}
              <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
                <h2 className="text-sm font-semibold text-slate-900">Contact & application</h2>
                <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <InfoRow icon={Mail} label="Email">
                    <a href={`mailto:${data.email}`} className="break-all hover:text-brand-700">
                      {data.email}
                    </a>
                  </InfoRow>
                  <InfoRow icon={Phone} label="Phone">
                    <a href={`tel:${data.phoneNumber}`} className="hover:text-brand-700">
                      {data.phoneNumber}
                    </a>
                  </InfoRow>
                  <InfoRow icon={MapPin} label="Country">
                    {data.country}
                  </InfoRow>
                  <InfoRow icon={Calendar} label="Applied">
                    {formatDate(data.applicationDate)}
                  </InfoRow>
                </div>

                {(data.portfolioUrl || data.githubUrl || data.linkedInUrl) && (
                  <div className="mt-5 flex flex-wrap gap-2 border-t border-slate-100 pt-4">
                    {data.portfolioUrl && (
                      <ProfileLink href={data.portfolioUrl} label="Portfolio" icon={Globe} />
                    )}
                    {data.githubUrl && (
                      <ProfileLink href={data.githubUrl} label="GitHub" icon={Code2} />
                    )}
                    {data.linkedInUrl && (
                      <ProfileLink href={data.linkedInUrl} label="LinkedIn" icon={Briefcase} />
                    )}
                  </div>
                )}
              </section>

              {/* Motivation */}
              <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
                <h2 className="text-sm font-semibold text-slate-900">Motivation</h2>
                {data.motivation ? (
                  <p className="mt-3 text-sm leading-relaxed whitespace-pre-line text-slate-600">
                    {data.motivation}
                  </p>
                ) : (
                  <p className="mt-3 text-sm text-slate-400 italic">
                    No motivation statement provided.
                  </p>
                )}
              </section>
            </div>

            <div className="space-y-4">
              <StatusUpdater applicant={data} />
              <NotesEditor applicant={data} />
              <p className="px-1 text-xs text-slate-400">
                Last updated {formatDateTime(data.updatedAt)}
              </p>
            </div>
          </div>
        </>
      )}
    </div>
  )
}
