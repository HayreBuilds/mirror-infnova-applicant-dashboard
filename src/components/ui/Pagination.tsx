import { ChevronLeft, ChevronRight } from 'lucide-react'

import type { PaginationMeta } from '@/lib/types'

interface PaginationProps {
  meta: PaginationMeta
  onPageChange: (page: number) => void
}

/** Compact page-number strip with ellipses, e.g. 1 … 4 [5] 6 … 12. */
function pageItems(current: number, totalPages: number): (number | 'gap')[] {
  const pages = new Set<number>([1, totalPages, current - 1, current, current + 1])
  const sorted = [...pages].filter((p) => p >= 1 && p <= totalPages).sort((a, b) => a - b)

  const items: (number | 'gap')[] = []
  let previous = 0
  for (const page of sorted) {
    if (page - previous > 1) items.push('gap')
    items.push(page)
    previous = page
  }
  return items
}

export function Pagination({ meta, onPageChange }: PaginationProps) {
  const { page, limit, total, totalPages } = meta
  if (total === 0) return null

  const from = (page - 1) * limit + 1
  const to = Math.min(page * limit, total)

  return (
    <nav
      aria-label="Pagination"
      className="flex flex-col items-center justify-between gap-3 sm:flex-row"
    >
      <p className="text-sm text-slate-500">
        Showing <span className="font-medium text-slate-700 tabular-nums">{from}–{to}</span> of{' '}
        <span className="font-medium text-slate-700 tabular-nums">{total}</span> applicants
      </p>

      <div className="flex items-center gap-1">
        <button
          type="button"
          onClick={() => onPageChange(page - 1)}
          disabled={page <= 1}
          aria-label="Previous page"
          className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
        >
          <ChevronLeft className="size-4" aria-hidden />
          <span className="hidden sm:inline">Previous</span>
        </button>

        <div className="hidden items-center gap-1 sm:flex">
          {pageItems(page, totalPages).map((item, index) =>
            item === 'gap' ? (
              <span key={`gap-${index}`} className="px-1.5 text-sm text-slate-400" aria-hidden>
                …
              </span>
            ) : (
              <button
                key={item}
                type="button"
                onClick={() => onPageChange(item)}
                aria-label={`Page ${item}`}
                aria-current={item === page ? 'page' : undefined}
                className={[
                  'min-w-9 rounded-lg px-2.5 py-1.5 text-sm font-medium tabular-nums transition',
                  item === page
                    ? 'bg-brand-600 text-white shadow-sm'
                    : 'border border-slate-300 bg-white text-slate-700 hover:bg-slate-50',
                ].join(' ')}
              >
                {item}
              </button>
            ),
          )}
        </div>

        <span className="px-2 text-sm text-slate-500 tabular-nums sm:hidden">
          {page} / {totalPages}
        </span>

        <button
          type="button"
          onClick={() => onPageChange(page + 1)}
          disabled={page >= totalPages}
          aria-label="Next page"
          className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
        >
          <span className="hidden sm:inline">Next</span>
          <ChevronRight className="size-4" aria-hidden />
        </button>
      </div>
    </nav>
  )
}
