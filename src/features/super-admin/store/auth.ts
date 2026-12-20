import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { useSession } from '@/stores/session'

export interface AuthUser { name: string; email: string; role: 'super_admin'; avatarHue: number }

interface AuthState {
  user: AuthUser | null
  login: (email: string) => void
  logout: () => void
}

export const useAuth = create<AuthState>()(
  persist(
    (set) => ({
      user: { name: 'Abdirahman Warsame', email: 'admin@sombill.so', role: 'super_admin', avatarHue: 14 },
      login: (email) => set({ user: { name: 'Abdirahman Warsame', email, role: 'super_admin', avatarHue: 14 } }),
      logout: () => { void useSession.getState().logout(); set({ user: null }) },
    }),
    { name: 'sombill-auth' },
  ),
)
