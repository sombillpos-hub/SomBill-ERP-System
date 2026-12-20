import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { ME } from '@sales/data/sales'
import { useSession } from '@/stores/session'

export interface AuthUser { name: string; email: string; role: 'sales'; avatarHue: number; business: string }

interface AuthState {
  user: AuthUser | null
  login: (email: string) => void
  logout: () => void
}

const base = { name: ME.name, role: 'sales' as const, avatarHue: ME.hue, business: 'Hodan Fashion & Footwear' }

export const useAuth = create<AuthState>()(
  persist(
    (set) => ({
      user: { ...base, email: ME.email },
      login: (email) => set({ user: { ...base, email } }),
      logout: () => { void useSession.getState().logout(); set({ user: null }) },
    }),
    { name: 'sombill-sales-auth' },
  ),
)
