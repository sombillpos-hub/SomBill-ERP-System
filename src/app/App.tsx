// Root SomBill ERP application component.
import { useEffect } from 'react';
import { RouterProvider } from 'react-router';
import { QueryClientProvider } from '@tanstack/react-query';
import { Toaster } from 'sonner';
import { useUI } from '@website/store/ui';
import { ErrorBoundary } from '@/components/common/ErrorBoundary';
import { OfflineBanner } from '@/components/shared/OfflineBanner';
import { queryClient } from '@/lib/query-client';
import { appRouter } from './routes';

function ThemeSync() {
  const theme = useUI((s) => s.theme);
  const lang = useUI((s) => s.lang);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
    document.documentElement.lang = lang;
  }, [theme, lang]);

  return null;
}

export function App() {
  const theme = useUI((s) => s.theme);

  return (
    <ErrorBoundary fallbackTitle="SomBill ERP encountered an unexpected error">
      <QueryClientProvider client={queryClient}>
        <ThemeSync />
        <OfflineBanner />
        <RouterProvider router={appRouter} />
        <Toaster
          theme={theme}
          position="bottom-left"
          richColors
          toastOptions={{
            style: {
              borderRadius: 16,
              fontFamily: 'var(--font-sans)',
              background: 'var(--surface-2)',
              border: '1px solid var(--line-strong)',
              color: 'var(--fg)',
            },
          }}
        />
      </QueryClientProvider>
    </ErrorBoundary>
  );
}

export default App;
