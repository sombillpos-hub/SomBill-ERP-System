// Global keyboard shortcut hook for fast POS (F2, F4, F8) and Command Palette (Ctrl+K).
import { useEffect } from 'react';

export interface KeyboardShortcut {
  key: string;
  ctrlOrMeta?: boolean;
  handler: (event: KeyboardEvent) => void;
  allowInInput?: boolean;
}

export function useKeyboardShortcuts(shortcuts: readonly KeyboardShortcut[], enabled = true) {
  useEffect(() => {
    if (!enabled) return;

    const onKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      const isInput =
        target?.tagName === 'INPUT' ||
        target?.tagName === 'TEXTAREA' ||
        target?.isContentEditable;

      for (const shortcut of shortcuts) {
        const keyMatches = event.key.toLowerCase() === shortcut.key.toLowerCase();
        const modMatches = shortcut.ctrlOrMeta
          ? event.ctrlKey || event.metaKey
          : !event.ctrlKey && !event.metaKey;

        if (keyMatches && modMatches) {
          if (isInput && !shortcut.allowInInput) continue;
          event.preventDefault();
          shortcut.handler(event);
          return;
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [shortcuts, enabled]);
}
