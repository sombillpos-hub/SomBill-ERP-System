import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { ME } from '@accountant/data/acct'
import { useSession } from '@/stores/session'

export interface AuthUser { name: string; email: string; role: 'accountant'; avatarHue: number; business: string }

interface AuthState {
  user: AuthUser | null
  login: (email: string) => void
  logout: () => void
}

const base = { name: ME.name, role: 'accountant' as const, avatarHue: ME.hue, business: 'Hodan Fashion & Footwear' }

export const useAuth = create<AuthState>()(
  persist(
    (set) => ({
      user: { ...base, email: ME.email },
      login: (email) => set({ user: { ...base, email } }),
      logout: () => { void useSession.getState().logout(); set({ user: null }) },
    }),
    { name: 'sombill-accountant-auth' },
  ),
)
