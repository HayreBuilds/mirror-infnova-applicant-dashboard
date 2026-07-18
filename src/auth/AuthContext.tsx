import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react'
import { useQueryClient } from '@tanstack/react-query'

import * as api from '@/lib/api'
import type { User } from '@/lib/types'
import {
  clearSession,
  readSession,
  writeSession,
  type StoredSession,
} from './session-storage'

export type LogoutReason = 'user' | 'expired'

interface AuthContextValue {
  user: User | null
  isAuthenticated: boolean
  /** Why the last sign-out happened — drives the "session expired" notice. */
  logoutReason: LogoutReason | null
  login: (email: string, password: string) => Promise<void>
  logout: () => Promise<void>
  clearLogoutReason: () => void
}

const AuthContext = createContext<AuthContextValue | null>(null)

function loadValidSession(): StoredSession | null {
  const session = readSession()
  if (!session) return null
  if (session.expiresAt <= Date.now()) {
    clearSession()
    return null
  }
  return session
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient()

  // Restore a still-valid session synchronously so a page refresh never
  // flashes the login screen for an authenticated admin.
  const [session, setSession] = useState<StoredSession | null>(() => {
    const restored = loadValidSession()
    api.setAccessToken(restored?.accessToken ?? null)
    return restored
  })
  const [logoutReason, setLogoutReason] = useState<LogoutReason | null>(null)

  const sessionRef = useRef(session)
  sessionRef.current = session

  const endSession = useCallback(
    (reason: LogoutReason) => {
      if (!sessionRef.current) return
      api.setAccessToken(null)
      clearSession()
      setSession(null)
      setLogoutReason(reason)
      queryClient.clear()
    },
    [queryClient],
  )

  // Any 401 from a protected request means the token expired or was revoked.
  useEffect(() => api.onSessionExpired(() => endSession('expired')), [endSession])

  // Proactively expire the session the moment the token's hour is up,
  // instead of waiting for the next failing request.
  useEffect(() => {
    if (!session) return
    const remaining = session.expiresAt - Date.now()
    const timer = window.setTimeout(() => endSession('expired'), Math.max(remaining, 0))
    return () => window.clearTimeout(timer)
  }, [session, endSession])

  const login = useCallback(async (email: string, password: string) => {
    const response = await api.login(email, password)
    const next: StoredSession = {
      accessToken: response.accessToken,
      expiresAt: Date.now() + response.expiresIn * 1000,
      user: response.user,
    }
    api.setAccessToken(next.accessToken)
    writeSession(next)
    setSession(next)
    setLogoutReason(null)
  }, [])

  const logout = useCallback(async () => {
    try {
      await api.logout()
    } catch {
      // Even if the server call fails, the client must still sign out.
    } finally {
      endSession('user')
    }
  }, [endSession])

  const clearLogoutReason = useCallback(() => setLogoutReason(null), [])

  const value = useMemo<AuthContextValue>(
    () => ({
      user: session?.user ?? null,
      isAuthenticated: session !== null,
      logoutReason,
      login,
      logout,
      clearLogoutReason,
    }),
    [session, logoutReason, login, logout, clearLogoutReason],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) throw new Error('useAuth must be used within an AuthProvider')
  return context
}
