import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'

import * as api from '@/lib/api'
import type {
  Applicant,
  ApplicantListParams,
  ApplicantStatus,
  PaginatedApplicants,
} from '@/lib/types'

export const queryKeys = {
  applicants: (params: ApplicantListParams) => ['applicants', params] as const,
  applicant: (id: string) => ['applicant', id] as const,
  dashboardSummary: ['dashboard-summary'] as const,
  tracks: ['tracks'] as const,
  statuses: ['statuses'] as const,
  countries: ['countries'] as const,
  experienceLevels: ['experience-levels'] as const,
}

export function useApplicants(params: ApplicantListParams) {
  return useQuery({
    queryKey: queryKeys.applicants(params),
    queryFn: ({ signal }) => api.getApplicants(params, signal),
    placeholderData: (previous) => previous, // keep rows visible while refetching
  })
}

export function useApplicant(id: string) {
  return useQuery({
    queryKey: queryKeys.applicant(id),
    queryFn: ({ signal }) => api.getApplicant(id, signal),
  })
}

export function useDashboardSummary() {
  return useQuery({
    queryKey: queryKeys.dashboardSummary,
    queryFn: ({ signal }) => api.getDashboardSummary(signal),
  })
}

const REFERENCE_STALE_TIME = 5 * 60_000 // reference data rarely changes

export function useTracks() {
  return useQuery({
    queryKey: queryKeys.tracks,
    queryFn: ({ signal }) => api.getTracks(signal),
    staleTime: REFERENCE_STALE_TIME,
  })
}

export function useApplicationStatuses() {
  return useQuery({
    queryKey: queryKeys.statuses,
    queryFn: ({ signal }) => api.getApplicationStatuses(signal),
    staleTime: REFERENCE_STALE_TIME,
  })
}

export function useCountries() {
  return useQuery({
    queryKey: queryKeys.countries,
    queryFn: ({ signal }) => api.getCountries(signal),
    staleTime: REFERENCE_STALE_TIME,
  })
}

export function useExperienceLevels() {
  return useQuery({
    queryKey: queryKeys.experienceLevels,
    queryFn: ({ signal }) => api.getExperienceLevels(signal),
    staleTime: REFERENCE_STALE_TIME,
  })
}

export function useUpdateApplicantStatus(id: string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (status: ApplicantStatus) => api.updateApplicantStatus(id, status),
    onSuccess: (summary) => {
      // Sync the detail cache immediately, then refresh derived views.
      queryClient.setQueryData<Applicant>(queryKeys.applicant(id), (current) =>
        current ? { ...current, status: summary.status, applicationDate: summary.applicationDate } : current,
      )
      queryClient.setQueriesData<PaginatedApplicants>({ queryKey: ['applicants'] }, (current) =>
        current
          ? {
              ...current,
              data: current.data.map((row) => (row.id === id ? { ...row, status: summary.status } : row)),
            }
          : current,
      )
      void queryClient.invalidateQueries({ queryKey: ['applicants'] })
      void queryClient.invalidateQueries({ queryKey: queryKeys.dashboardSummary })
    },
  })
}

export function useUpdateApplicantNotes(id: string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (notes: string | null) => api.updateApplicantNotes(id, notes),
    onSuccess: (result) => {
      queryClient.setQueryData<Applicant>(queryKeys.applicant(id), (current) =>
        current ? { ...current, notes: result.notes, updatedAt: result.updatedAt } : current,
      )
    },
  })
}
