import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { ME } from '@inventory/data/inv'
import { useSession } from '@/stores/session'

export interface AuthUser { name: string; email: string; role: 'inventory'; avatarHue: number; business: string }

interface AuthState {
  user: AuthUser | null
  login: (email: string) => void
  logout: () => void
}

const base = { name: ME.name, role: 'inventory' as const, avatarHue: ME.hue, business: 'Hodan Fashion & Footwear' }

export const useAuth = create<AuthState>()(
  persist(
    (set) => ({
      user: { ...base, email: ME.email },
      login: (email) => set({ user: { ...base, email } }),
      logout: () => { void useSession.getState().logout(); set({ user: null }) },
    }),
    { name: 'sombill-inventory-auth' },
  ),
)
