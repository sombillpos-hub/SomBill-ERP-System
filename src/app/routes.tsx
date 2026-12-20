// Unified SomBill ERP Router — Public Website (Step 1) + future 6 Role Dashboards.
import { lazy, Suspense, type ReactNode } from 'react';
import { createBrowserRouter } from 'react-router';
import { WebsiteLayout } from '@website/components/layout/WebsiteLayout';
import HomePage from '@website/pages/Home';

const FeaturesPage = lazy(() => import('@website/pages/Features'));
const PricingPage = lazy(() => import('@website/pages/Pricing'));
const RegisterPage = lazy(() => import('@website/pages/Register'));
const AboutPage = lazy(() => import('@website/pages/About'));
const ContactPage = lazy(() => import('@website/pages/Contact'));
const CollectionPage = lazy(() => import('@website/pages/Collection'));
const ProductPage = lazy(() => import('@website/pages/Product'));
const LoginPage = lazy(() => import('@website/pages/Login'));
const NotFoundPage = lazy(() => import('@website/pages/NotFound'));

function PageLoader({ children }: { children: ReactNode }) {
  return (
    <Suspense
      fallback={
        <div className="grid min-h-[80vh] place-items-center">
          <div className="size-14 animate-spin rounded-2xl border-4 border-accent/30 border-t-accent" />
        </div>
      }
    >
      {children}
    </Suspense>
  );
}

export const appRouter = createBrowserRouter([
  {
    path: '/',
    element: <WebsiteLayout />,
    children: [
      { index: true, element: <HomePage /> },
      { path: 'features', element: <PageLoader><FeaturesPage /></PageLoader> },
      { path: 'pricing', element: <PageLoader><PricingPage /></PageLoader> },
      { path: 'register', element: <PageLoader><RegisterPage /></PageLoader> },
      { path: 'about', element: <PageLoader><AboutPage /></PageLoader> },
      { path: 'contact', element: <PageLoader><ContactPage /></PageLoader> },
      { path: 'collection', element: <PageLoader><CollectionPage /></PageLoader> },
      { path: 'collection/:id', element: <PageLoader><ProductPage /></PageLoader> },
      { path: '*', element: <PageLoader><NotFoundPage /></PageLoader> },
    ],
  },
  {
    path: '/login',
    element: <PageLoader><LoginPage /></PageLoader>,
  },
]);
