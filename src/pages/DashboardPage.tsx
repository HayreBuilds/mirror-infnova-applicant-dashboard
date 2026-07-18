import { Link } from 'react-router-dom'
import {
  CheckCircle2,
  Clock3,
  Star,
  Users,
  XCircle,
  type LucideIcon,
} from 'lucide-react'

import { useAuth } from '@/auth/AuthContext'
import { useDashboardSummary } from '@/hooks/queries'
import {
  STATUS_BAR_COLORS,
  STATUS_LABELS,
  TRACK_LABELS,
} from '@/lib/format'
import type { ApplicantStatus, Track } from '@/lib/types'
import { ErrorState } from '@/components/ui/ErrorState'

const STATUS_ORDER: ApplicantStatus[] = ['pending', 'shortlisted', 'accepted', 'rejected']
const TRACK_ORDER: Track[] = ['frontend', 'backend', 'ui-ux', 'data-analytics', 'mobile']

const STATUS_TILE_META: Record<ApplicantStatus, { icon: LucideIcon; iconClass: string }> = {
  pending: { icon: Clock3, iconClass: 'bg-amber-100 text-amber-600' },
  shortlisted: { icon: Star, iconClass: 'bg-sky-100 text-sky-600' },
  accepted: { icon: CheckCircle2, iconClass: 'bg-emerald-100 text-emerald-600' },
  rejected: { icon: XCircle, iconClass: 'bg-rose-100 text-rose-600' },
}

function StatTile({
  label,
  value,
  icon: Icon,
  iconClass,
  to,
}: {
  label: string
  value: number
  icon: LucideIcon
  iconClass: string
  to: string
}) {
  return (
    <Link
      to={to}
      className="group flex items-center gap-4 rounded-xl border border-slate-200 bg-white p-4 shadow-sm transition hover:border-brand-300 hover:shadow-md sm:p-5"
    >
      <div className={`flex size-11 shrink-0 items-center justify-center rounded-lg ${iconClass}`}>
        <Icon className="size-5" aria-hidden />
      </div>
      <div className="min-w-0">
        <p className="truncate text-sm text-slate-500">{label}</p>
        <p className="text-2xl font-semibold tracking-tight text-slate-900 tabular-nums">
          {value}
        </p>
      </div>
    </Link>
  )
}

function DistributionCard<K extends string>({
  title,
  order,
  labels,
  counts,
  total,
  barClass,
  linkFor,
}: {
  title: string
  order: K[]
  labels: Record<K, string>
  counts: Partial<Record<K, number>>
  total: number
  barClass: (key: K) => string
  linkFor: (key: K) => string
}) {
  return (
    <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
      <h2 className="text-sm font-semibold text-slate-900">{title}</h2>
      <ul className="mt-4 space-y-4">
        {order.map((key) => {
          const count = counts[key] ?? 0
          const percent = total > 0 ? Math.round((count / total) * 100) : 0
          return (
            <li key={key}>
              <Link to={linkFor(key)} className="group block">
                <div className="mb-1.5 flex items-baseline justify-between gap-2 text-sm">
                  <span className="font-medium text-slate-700 group-hover:text-brand-700">
                    {labels[key]}
                  </span>
                  <span className="text-slate-500 tabular-nums">
                    {count} <span className="text-slate-400">({percent}%)</span>
                  </span>
                </div>
                <div
                  className="h-2 overflow-hidden rounded-full bg-slate-100"
                  role="progressbar"
                  aria-label={`${labels[key]}: ${count} of ${total}`}
                  aria-valuenow={count}
                  aria-valuemin={0}
                  aria-valuemax={total}
                >
                  <div
                    className={`h-full rounded-full transition-[width] duration-500 ${barClass(key)}`}
                    style={{ width: `${percent}%` }}
                  />
                </div>
              </Link>
            </li>
          )
        })}
      </ul>
    </section>
  )
}

function DashboardSkeleton() {
  return (
    <div className="space-y-6" aria-hidden>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-5">
        {Array.from({ length: 5 }, (_, i) => (
          <div key={i} className="skeleton h-[84px]" />
        ))}
      </div>
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="skeleton h-72" />
        <div className="skeleton h-72" />
      </div>
    </div>
  )
}

export function DashboardPage() {
  const { user } = useAuth()
  const { data, isPending, isError, error, refetch, isRefetching } = useDashboardSummary()

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900">Dashboard</h1>
        <p className="mt-1 text-sm text-slate-500">
          Welcome back{user ? `, ${user.fullName}` : ''}. Here is the current state of the
          internship applications.
        </p>
      </header>

      {isPending ? (
        <>
          <p role="status" className="sr-only">
            Loading dashboard summary
          </p>
          <DashboardSkeleton />
        </>
      ) : isError ? (
        <ErrorState
          title="Could not load the dashboard"
          message={error.message}
          onRetry={() => refetch()}
          retrying={isRefetching}
        />
      ) : (
        <>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-5">
            <StatTile
              label="Total applicants"
              value={data.totalApplicants}
              icon={Users}
              iconClass="bg-brand-100 text-brand-700"
              to="/applicants"
            />
            {STATUS_ORDER.map((status) => (
              <StatTile
                key={status}
                label={STATUS_LABELS[status]}
                value={data.byStatus[status] ?? 0}
                icon={STATUS_TILE_META[status].icon}
                iconClass={STATUS_TILE_META[status].iconClass}
                to={`/applicants?status=${status}`}
              />
            ))}
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <DistributionCard
              title="Applications by status"
              order={STATUS_ORDER}
              labels={STATUS_LABELS}
              counts={data.byStatus}
              total={data.totalApplicants}
              barClass={(status) => STATUS_BAR_COLORS[status]}
              linkFor={(status) => `/applicants?status=${status}`}
            />
            <DistributionCard
              title="Applications by track"
              order={TRACK_ORDER}
              labels={TRACK_LABELS}
              counts={data.byTrack}
              total={data.totalApplicants}
              barClass={() => 'bg-brand-500'}
              linkFor={(track) => `/applicants?track=${track}`}
            />
          </div>
        </>
      )}
    </div>
  )
}
