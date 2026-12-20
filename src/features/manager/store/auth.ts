import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { useSession } from '@/stores/session'

export interface AuthUser { name: string; email: string; role: 'manager'; avatarHue: number; business: string }

interface AuthState {
  user: AuthUser | null
  login: (email: string) => void
  logout: () => void
}

const base = { name: 'Hodan Abdi Farah', role: 'manager' as const, avatarHue: 18, business: 'Hodan Fashion & Footwear' }

export const useAuth = create<AuthState>()(
  persist(
    (set) => ({
      user: { ...base, email: 'hodan@hodanfashion.so' },
      login: (email) => set({ user: { ...base, email } }),
      logout: () => { void useSession.getState().logout(); set({ user: null }) },
    }),
    { name: 'sombill-mgr-auth' },
  ),
)
