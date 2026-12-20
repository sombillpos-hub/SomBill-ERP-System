import { useSession } from '@/stores/session'

export interface AuthUser { name: string; email: string; role: 'accountant'; avatarHue: number; business: string }

interface AuthState {
  user: AuthUser | null
  login: (email: string) => void
  logout: () => void
}

export function useAuth<T = AuthState>(selector?: (s: AuthState) => T): T {
  const sessionUser = useSession((s) => s.user)
  const sessionOrg = useSession((s) => s.organization)
  const sessionLogout = useSession((s) => s.logout)
  const state: AuthState = {
    user: sessionUser
      ? {
          name: sessionUser.name,
          email: sessionUser.email,
          role: 'accountant',
          avatarHue: sessionUser.hue ?? 18,
          business: sessionOrg?.name ?? 'SomBill ERP',
        }
      : null,
    login: () => {},
    logout: () => { void sessionLogout() },
  }
  return selector ? selector(state) : (state as unknown as T)
}
