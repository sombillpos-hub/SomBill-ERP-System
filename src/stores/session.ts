// Unified Zustand session store for SomBill ERP — syncs with JWT backend session.
import { create } from 'zustand';
import {
  authApi,
  loadSession,
  saveSession,
  roleToDashboardRoute,
  type AuthSession,
  type MfaChallenge,
  type SessionOrganization,
  type SessionUser,
} from '@/lib/sombill-api';

interface SessionState {
  session: AuthSession | null;
  user: SessionUser | null;
  organization: SessionOrganization | null;
  isAuthenticated: boolean;
  login: (email: string, password: string, rememberMe?: boolean) => Promise<AuthSession | MfaChallenge>;
  loginWithPin: (org: string, branch: string, pin: string, terminal?: string) => Promise<AuthSession>;
  verifyOtp: (challengeId: string, code: string) => Promise<AuthSession>;
  setSession: (session: AuthSession | null) => void;
  logout: () => Promise<void>;
  homeRoute: () => string;
}

const initial = loadSession();

export const useSession = create<SessionState>((set, get) => ({
  session: initial,
  user: initial?.user ?? null,
  organization: initial?.organization ?? null,
  isAuthenticated: Boolean(initial?.accessToken && initial?.user),

  setSession: (session) => {
    saveSession(session);
    set({
      session,
      user: session?.user ?? null,
      organization: session?.organization ?? null,
      isAuthenticated: Boolean(session?.accessToken && session?.user),
    });
  },

  login: async (email, password, rememberMe = false) => {
    const res = await authApi.login(email, password, rememberMe);
    if (!('mfaRequired' in res)) {
      set({
        session: res,
        user: res.user,
        organization: res.organization,
        isAuthenticated: true,
      });
    }
    return res;
  },

  loginWithPin: async (org, branch, pin, terminal) => {
    const res = await authApi.pin(org, branch, pin, terminal);
    set({
      session: res,
      user: res.user,
      organization: res.organization,
      isAuthenticated: true,
    });
    return res;
  },

  verifyOtp: async (challengeId, code) => {
    const res = await authApi.verifyOtp(challengeId, code);
    set({
      session: res,
      user: res.user,
      organization: res.organization,
      isAuthenticated: true,
    });
    return res;
  },

  logout: async () => {
    await authApi.logout();
    set({
      session: null,
      user: null,
      organization: null,
      isAuthenticated: false,
    });
  },

  homeRoute: () => {
    const u = get().user;
    return u ? roleToDashboardRoute(u.role) : '/login';
  },
}));
