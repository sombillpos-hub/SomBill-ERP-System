// Root application component — minimal foundation shell ready for module development.
import { AppProviders } from './providers';

export function App() {
  return (
    <AppProviders>
      <main className="flex min-h-screen items-center justify-center bg-slate-50 p-6 text-slate-900">
        <div className="max-w-md rounded-xl border border-slate-200 bg-white p-8 text-center shadow-sm">
          <h1 className="text-xl font-semibold tracking-tight">
            SomBill ERP System
          </h1>
          <p className="mt-2 text-sm text-slate-600">
            Multi-Tenant SaaS ERP foundation initialized and ready for feature development.
          </p>
        </div>
      </main>
    </AppProviders>
  );
}

export default App;
