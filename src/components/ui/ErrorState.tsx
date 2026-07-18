import { AlertTriangle, RotateCcw } from 'lucide-react'

interface ErrorStateProps {
  title?: string
  message: string
  onRetry?: () => void
  retrying?: boolean
}

/** Full-width error panel with an optional retry action. */
export function ErrorState({
  title = 'Something went wrong',
  message,
  onRetry,
  retrying = false,
}: ErrorStateProps) {
  return (
    <div
      role="alert"
      className="flex flex-col items-center gap-3 rounded-xl border border-rose-200 bg-rose-50/60 px-6 py-10 text-center"
    >
      <div className="flex size-12 items-center justify-center rounded-full bg-rose-100">
        <AlertTriangle className="size-6 text-rose-600" aria-hidden />
      </div>
      <div>
        <h3 className="text-sm font-semibold text-rose-800">{title}</h3>
        <p className="mt-1 max-w-md text-sm text-rose-700">{message}</p>
      </div>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          disabled={retrying}
          className="mt-1 inline-flex items-center gap-2 rounded-lg bg-rose-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-rose-700 disabled:opacity-60"
        >
          <RotateCcw className={`size-4 ${retrying ? 'animate-spin' : ''}`} aria-hidden />
          {retrying ? 'Retrying…' : 'Try again'}
        </button>
      )}
    </div>
  )
}
