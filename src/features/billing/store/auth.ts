import { useSession } from '@/stores/session'

export type Role = 'owner' | 'super_admin'
export interface AuthUser {
  name: string
  email: string
  role: Role
  avatarHue: number
  business: string
}

interface AuthState {
  user: AuthUser | null
  login: (role: Role) => void
  logout: () => void
}

function deriveUser(): AuthUser | null {
  const s = useSession.getState()
  if (!s.user) return null
  const role: Role = s.user.role === 'super_admin' ? 'super_admin' : 'owner'
  return {
    name: s.user.name,
    email: s.user.email,
    role,
    avatarHue: role === 'super_admin' ? 24 : 8,
    business: role === 'super_admin' ? 'SomBill Technologies' : 'SomBill ERP',
  }
}

export function useAuth<T = AuthState>(selector?: (state: AuthState) => T): T {
  const sessionUser = useSession((s) => s.user)
  const sessionLogout = useSession((s) => s.logout)

  const role: Role = sessionUser?.role === 'super_admin' ? 'super_admin' : 'owner'
  const user: AuthUser | null = sessionUser
    ? {
        name: sessionUser.name,
        email: sessionUser.email,
        role,
        avatarHue: role === 'super_admin' ? 24 : 8,
        business: role === 'super_admin' ? 'SomBill Technologies' : 'SomBill ERP',
      }
    : null

  const state: AuthState = {
    user,
    login: () => {
      // Production auth is strictly managed via /login (Supabase DB).
    },
    logout: () => {
      void sessionLogout()
    },
  }

  return selector ? selector(state) : (state as unknown as T)
}

useAuth.getState = (): AuthState => ({
  user: deriveUser(),
  login: () => {},
  logout: () => {
    void useSession.getState().logout()
  },
})
