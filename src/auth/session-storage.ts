import type { User } from '@/lib/types'

const STORAGE_KEY = 'infnova.session'

export interface StoredSession {
  accessToken: string
  /** Epoch ms after which the token is considered expired client-side. */
  expiresAt: number
  user: User
}

export function readSession(): StoredSession | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return null
    const session = JSON.parse(raw) as StoredSession
    if (!session.accessToken || !session.expiresAt || !session.user) return null
    return session
  } catch {
    return null
  }
}

export function writeSession(session: StoredSession) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(session))
}

export function clearSession() {
  localStorage.removeItem(STORAGE_KEY)
}
