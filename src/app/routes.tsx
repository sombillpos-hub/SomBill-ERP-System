// Unified SomBill ERP Router — Website + Super Admin + remaining Role Dashboards.
import { lazy, Suspense, type ReactNode } from 'react';
import { createBrowserRouter, Navigate } from 'react-router';
import { WebsiteLayout } from '@website/components/layout/WebsiteLayout';
import HomePage from '@website/pages/Home';

// Website lazy pages
const FeaturesPage = lazy(() => import('@website/pages/Features'));
const PricingPage = lazy(() => import('@website/pages/Pricing'));
const RegisterPage = lazy(() => import('@website/pages/Register'));
const AboutPage = lazy(() => import('@website/pages/About'));
const ContactPage = lazy(() => import('@website/pages/Contact'));
const CollectionPage = lazy(() => import('@website/pages/Collection'));
const ProductPage = lazy(() => import('@website/pages/Product'));
const LoginPage = lazy(() => import('@website/pages/Login'));
const NotFoundPage = lazy(() => import('@website/pages/NotFound'));

// Super Admin lazy shell & pages
const SuperAdminShell = lazy(() =>
  import('@super-admin/components/layout/AppShell').then((m) => ({ default: m.AppShell }))
);
const SuperAdminDashboard = lazy(() => import('@super-admin/pages/Dashboard'));
const SuperAdminOrganizations = lazy(() => import('@super-admin/pages/Organizations'));
const SuperAdminOrgDetail = lazy(() => import('@super-admin/pages/OrganizationDetail'));
const SuperAdminPlans = lazy(() => import('@super-admin/pages/Plans'));
const SuperAdminSubscriptions = lazy(() => import('@super-admin/pages/Subscriptions'));
const SuperAdminInquiries = lazy(() => import('@super-admin/pages/Inquiries'));
const SuperAdminAnalytics = lazy(() => import('@super-admin/pages/Analytics'));
const SuperAdminHealth = lazy(() => import('@super-admin/pages/SystemHealth'));
const SuperAdminAuditLogs = lazy(() => import('@super-admin/pages/AuditLogs'));
const SuperAdminSettings = lazy(() => import('@super-admin/pages/Settings'));
const SuperAdminNotifications = lazy(() => import('@super-admin/pages/Notifications'));
const SuperAdminProfile = lazy(() => import('@super-admin/pages/Profile'));
const SuperAdminNotFound = lazy(() => import('@super-admin/pages/NotFound'));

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
  {
    path: '/super-admin',
    element: <PageLoader><SuperAdminShell /></PageLoader>,
    children: [
      { index: true, element: <Navigate to="dashboard" replace /> },
      { path: 'dashboard', element: <PageLoader><SuperAdminDashboard /></PageLoader> },
      { path: 'organizations', element: <PageLoader><SuperAdminOrganizations /></PageLoader> },
      { path: 'organizations/:id', element: <PageLoader><SuperAdminOrgDetail /></PageLoader> },
      { path: 'plans', element: <PageLoader><SuperAdminPlans /></PageLoader> },
      { path: 'subscriptions', element: <PageLoader><SuperAdminSubscriptions /></PageLoader> },
      { path: 'inquiries', element: <PageLoader><SuperAdminInquiries /></PageLoader> },
      { path: 'analytics', element: <PageLoader><SuperAdminAnalytics /></PageLoader> },
      { path: 'system-health', element: <PageLoader><SuperAdminHealth /></PageLoader> },
      { path: 'audit-logs', element: <PageLoader><SuperAdminAuditLogs /></PageLoader> },
      { path: 'settings', element: <PageLoader><SuperAdminSettings /></PageLoader> },
      { path: 'notifications', element: <PageLoader><SuperAdminNotifications /></PageLoader> },
      { path: 'profile', element: <PageLoader><SuperAdminProfile /></PageLoader> },
      { path: '*', element: <PageLoader><SuperAdminNotFound /></PageLoader> },
    ],
  },
]);
