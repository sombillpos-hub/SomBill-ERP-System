import { useSession } from '@/stores/session'

export interface AuthUser { name: string; email: string; role: 'super_admin'; avatarHue: number }

interface AuthState {
  user: AuthUser | null
  login: (email: string) => void
  logout: () => void
}

export function useAuth<T = AuthState>(selector?: (s: AuthState) => T): T {
  const sessionUser = useSession((s) => s.user)
  const sessionLogout = useSession((s) => s.logout)
  const state: AuthState = {
    user: sessionUser
      ? { name: sessionUser.name, email: sessionUser.email, role: 'super_admin', avatarHue: sessionUser.hue ?? 14 }
      : null,
    login: () => {},
    logout: () => { void sessionLogout() },
  }
  return selector ? selector(state) : (state as unknown as T)
}
