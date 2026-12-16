// Client-side UI state store (Zustand): theme mode, sidebar collapse, and Command Palette (Ctrl+K).
import { create } from 'zustand';

export type ThemeMode = 'dark' | 'light';
export type AppLanguage = 'en' | 'so';

interface UiState {
  theme: ThemeMode;
  language: AppLanguage;
  sidebarCollapsed: boolean;
  commandPaletteOpen: boolean;
  setTheme: (theme: ThemeMode) => void;
  toggleTheme: () => void;
  setLanguage: (language: AppLanguage) => void;
  toggleSidebar: () => void;
  setSidebarCollapsed: (collapsed: boolean) => void;
  setCommandPaletteOpen: (open: boolean) => void;
}

function applyThemeToDocument(theme: ThemeMode) {
  if (typeof document === 'undefined') return;
  const root = document.documentElement;
  root.classList.toggle('dark', theme === 'dark');
  try {
    localStorage.setItem('shoes-system-theme', theme);
  } catch {
    // Ignore storage quota or privacy-mode errors
  }
}

export const useUiStore = create<UiState>((set, get) => ({
  theme: 'dark',
  language: 'en',
  sidebarCollapsed: false,
  commandPaletteOpen: false,
  setTheme: (theme) => {
    applyThemeToDocument(theme);
    set({ theme });
  },
  toggleTheme: () => {
    const next: ThemeMode = get().theme === 'dark' ? 'light' : 'dark';
    applyThemeToDocument(next);
    set({ theme: next });
  },
  setLanguage: (language) => {
    try {
      localStorage.setItem('shoes-system-lang', language);
    } catch {
      // Ignore storage errors
    }
    set({ language });
  },
  toggleSidebar: () => set((state) => ({ sidebarCollapsed: !state.sidebarCollapsed })),
  setSidebarCollapsed: (collapsed) => set({ sidebarCollapsed: collapsed }),
  setCommandPaletteOpen: (open) => set({ commandPaletteOpen: open }),
}));
