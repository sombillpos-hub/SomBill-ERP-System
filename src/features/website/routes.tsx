/**
 * Website route table — mount it in the host router:
 *
 *   import { websiteRoutes } from '@website/routes'
 *   const router = createBrowserRouter([...websiteRoutes, ...dashboardRoutes])
 *
 * or, if the host already defines the '/' layout route, spread `websiteChildRoutes`
 * into its `children` and keep `/login` as its own top-level route.
 */
import { lazy, Suspense } from 'react'
import type { RouteObject } from 'react-router'
import { WebsiteLayout } from '@website/components/layout/WebsiteLayout'
import HomePage from '@website/pages/Home'

const FeaturesPage = lazy(() => import('@website/pages/Features'))
const PricingPage = lazy(() => import('@website/pages/Pricing'))
const RegisterPage = lazy(() => import('@website/pages/Register'))
const AboutPage = lazy(() => import('@website/pages/About'))
const ContactPage = lazy(() => import('@website/pages/Contact'))
const CollectionPage = lazy(() => import('@website/pages/Collection'))
const ProductPage = lazy(() => import('@website/pages/Product'))
const LoginPage = lazy(() => import('@website/pages/Login'))
const NotFoundPage = lazy(() => import('@website/pages/NotFound'))
/* new pages */
const SolutionsPage = lazy(() => import('@website/pages/Solutions'))
const SolutionDetailPage = lazy(() => import('@website/pages/Solutions').then((m) => ({ default: m.SolutionDetailPage })))
const CustomersPage = lazy(() => import('@website/pages/Customers'))
const IntegrationsPage = lazy(() => import('@website/pages/Integrations'))
const SecurityPage = lazy(() => import('@website/pages/Security'))
const HelpPage = lazy(() => import('@website/pages/Help'))
const HelpArticlePage = lazy(() => import('@website/pages/Help').then((m) => ({ default: m.HelpArticlePage })))
const ChangelogPage = lazy(() => import('@website/pages/Changelog'))
const DemoPage = lazy(() => import('@website/pages/Demo'))
const RoiPage = lazy(() => import('@website/pages/Roi'))
const StatusPage = lazy(() => import('@website/pages/Status'))
const CareersPage = lazy(() => import('@website/pages/Company').then((m) => ({ default: m.CareersPage })))
const PartnersPage = lazy(() => import('@website/pages/Company').then((m) => ({ default: m.PartnersPage })))
const LegalPage = lazy(() => import('@website/pages/Company').then((m) => ({ default: m.LegalPage })))

function S({ children }: { children: React.ReactNode }) {
  return (
    <Suspense fallback={<div className="grid min-h-[80vh] place-items-center"><div className="size-14 animate-spin rounded-2xl border-4 border-accent/30 border-t-accent" /></div>}>
      {children}
    </Suspense>
  )
}

export const websiteChildRoutes: RouteObject[] = [
  { index: true, element: <HomePage /> },
  { path: 'features', element: <S><FeaturesPage /></S> },
  { path: 'pricing', element: <S><PricingPage /></S> },
  { path: 'register', element: <S><RegisterPage /></S> },
  { path: 'about', element: <S><AboutPage /></S> },
  { path: 'contact', element: <S><ContactPage /></S> },
  { path: 'collection', element: <S><CollectionPage /></S> },
  { path: 'collection/:id', element: <S><ProductPage /></S> },
  { path: 'solutions', element: <S><SolutionsPage /></S> },
  { path: 'solutions/:slug', element: <S><SolutionDetailPage /></S> },
  { path: 'customers', element: <S><CustomersPage /></S> },
  { path: 'integrations', element: <S><IntegrationsPage /></S> },
  { path: 'security', element: <S><SecurityPage /></S> },
  { path: 'help', element: <S><HelpPage /></S> },
  { path: 'help/:slug', element: <S><HelpArticlePage /></S> },
  { path: 'changelog', element: <S><ChangelogPage /></S> },
  { path: 'demo', element: <S><DemoPage /></S> },
  { path: 'roi', element: <S><RoiPage /></S> },
  { path: 'status', element: <S><StatusPage /></S> },
  { path: 'careers', element: <S><CareersPage /></S> },
  { path: 'partners', element: <S><PartnersPage /></S> },
  { path: 'privacy', element: <S><LegalPage /></S> },
  { path: 'terms', element: <S><LegalPage /></S> },
  { path: '*', element: <S><NotFoundPage /></S> },
]

export const websiteRoutes: RouteObject[] = [
  { path: '/', element: <WebsiteLayout />, children: websiteChildRoutes },
  { path: '/login', element: <S><LoginPage /></S> },
]

/** Every public path (for sitemaps / host guards). */
export const WEBSITE_PATHS = ['/', '/features', '/solutions', '/pricing', '/roi', '/customers', '/integrations', '/security', '/help', '/changelog', '/demo', '/status', '/careers', '/partners', '/about', '/contact', '/collection', '/register', '/login', '/privacy', '/terms']
