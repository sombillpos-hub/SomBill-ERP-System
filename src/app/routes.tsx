// Unified SomBill ERP Router — Website + Super Admin + remaining Role Dashboards.
import { lazy, Suspense, type ReactNode } from 'react';
import { createBrowserRouter, Navigate } from 'react-router';
import { RequireAuth } from '@/components/auth/RequireAuth';
import { WebsiteLayout } from '@website/components/layout/WebsiteLayout';
import { websiteChildRoutes } from '@website/routes';

// Website login page (top-level)
const LoginPage = lazy(() => import('@website/pages/Login'));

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

// Manager lazy shell & pages (27 pages)
const ManagerShell = lazy(() =>
  import('@manager/components/layout/AppShell').then((m) => ({ default: m.AppShell }))
);
const ManagerDashboard = lazy(() => import('@manager/pages/Dashboard'));
const ManagerApprovals = lazy(() => import('@manager/pages/Approvals'));
const ManagerProducts = lazy(() => import('@manager/pages/Products'));
const ManagerCategories = lazy(() => import('@manager/pages/Categories'));
const ManagerBrands = lazy(() => import('@manager/pages/Brands'));
const ManagerInventory = lazy(() => import('@manager/pages/Inventory'));
const ManagerTransfers = lazy(() => import('@manager/pages/Transfers'));
const ManagerSuppliers = lazy(() => import('@manager/pages/Suppliers'));
const ManagerPurchases = lazy(() => import('@manager/pages/Purchases'));
const ManagerSales = lazy(() => import('@manager/pages/Sales'));
const ManagerQuotations = lazy(() => import('@manager/pages/Quotations'));
const ManagerCustomers = lazy(() => import('@manager/pages/Customers'));
const ManagerPayments = lazy(() => import('@manager/pages/Payments'));
const ManagerExpenses = lazy(() => import('@manager/pages/Expenses'));
const ManagerAccounting = lazy(() => import('@manager/pages/Accounting'));
const ManagerFinancial = lazy(() => import('@manager/pages/Financial'));
const ManagerHrPayroll = lazy(() => import('@manager/pages/HrPayroll'));
const ManagerWhatsApp = lazy(() => import('@manager/pages/WhatsApp'));
const ManagerReports = lazy(() => import('@manager/pages/Reports'));
const ManagerBranches = lazy(() => import('@manager/pages/Branches'));
const ManagerEmployees = lazy(() => import('@manager/pages/Employees'));
const ManagerActivity = lazy(() => import('@manager/pages/Activity'));
const ManagerSettings = lazy(() => import('@manager/pages/Settings'));
const ManagerNotifications = lazy(() => import('@manager/pages/Notifications'));
const ManagerProfile = lazy(() => import('@manager/pages/Profile'));
const ManagerNotFound = lazy(() => import('@manager/pages/NotFound'));

// Cashier lazy shell & pages (13 pages)
const CashierShell = lazy(() =>
  import('@cashier/components/layout/AppShell').then((m) => ({ default: m.AppShell }))
);
const CashierDashboard = lazy(() => import('@cashier/pages/Dashboard'));
const CashierPos = lazy(() => import('@cashier/pages/Pos'));
const CashierProducts = lazy(() => import('@cashier/pages/Products'));
const CashierSalesHistory = lazy(() => import('@cashier/pages/SalesHistory'));
const CashierReceipts = lazy(() => import('@cashier/pages/Receipts'));
const CashierCustomers = lazy(() => import('@cashier/pages/Customers'));
const CashierReturns = lazy(() => import('@cashier/pages/Returns'));
const CashierShifts = lazy(() => import('@cashier/pages/Shifts'));
const CashierCustomerDisplay = lazy(() => import('@cashier/pages/CustomerDisplay'));
const CashierNotifications = lazy(() => import('@cashier/pages/Notifications'));
const CashierProfile = lazy(() => import('@cashier/pages/Profile'));
const CashierNotFound = lazy(() => import('@cashier/pages/NotFound'));

// Accountant lazy shell & pages (15 pages)
const AccountantShell = lazy(() =>
  import('@accountant/components/layout/AppShell').then((m) => ({ default: m.AppShell }))
);
const AccountantDashboard = lazy(() => import('@accountant/pages/Dashboard'));
const AccountantAccounts = lazy(() => import('@accountant/pages/Accounts'));
const AccountantJournals = lazy(() => import('@accountant/pages/Journals'));
const AccountantExpenses = lazy(() => import('@accountant/pages/Expenses'));
const AccountantPayments = lazy(() => import('@accountant/pages/Payments'));
const AccountantBanking = lazy(() => import('@accountant/pages/Banking'));
const AccountantPayroll = lazy(() => import('@accountant/pages/Payroll'));
const AccountantReports = lazy(() => import('@accountant/pages/Reports'));
const AccountantBudgets = lazy(() => import('@accountant/pages/Budgets'));
const AccountantTaxZakat = lazy(() => import('@accountant/pages/TaxZakat'));
const AccountantPeriodClose = lazy(() => import('@accountant/pages/PeriodClose'));
const AccountantNotifications = lazy(() => import('@accountant/pages/Notifications'));
const AccountantProfile = lazy(() => import('@accountant/pages/Profile'));
const AccountantNotFound = lazy(() => import('@accountant/pages/NotFound'));

// Inventory Manager lazy shell & pages (14 pages)
const InventoryShell = lazy(() =>
  import('@inventory/components/layout/AppShell').then((m) => ({ default: m.AppShell }))
);
const InventoryDashboard = lazy(() => import('@inventory/pages/Dashboard'));
const InventoryProducts = lazy(() => import('@inventory/pages/Products'));
const InventoryStock = lazy(() => import('@inventory/pages/Stock'));
const InventoryTransfers = lazy(() => import('@inventory/pages/Transfers'));
const InventoryStockCount = lazy(() => import('@inventory/pages/StockCount'));
const InventoryWarehouse = lazy(() => import('@inventory/pages/Warehouse'));
const InventoryPurchases = lazy(() => import('@inventory/pages/Purchases'));
const InventorySuppliers = lazy(() => import('@inventory/pages/Suppliers'));
const InventoryAlerts = lazy(() => import('@inventory/pages/Alerts'));
const InventoryReports = lazy(() => import('@inventory/pages/Reports'));
const InventoryNotifications = lazy(() => import('@inventory/pages/Notifications'));
const InventoryProfile = lazy(() => import('@inventory/pages/Profile'));
const InventoryNotFound = lazy(() => import('@inventory/pages/NotFound'));

// Sales Person lazy shell & pages (13 pages)
const SalesShell = lazy(() =>
  import('@sales/components/layout/AppShell').then((m) => ({ default: m.AppShell }))
);
const SalesDashboard = lazy(() => import('@sales/pages/Dashboard'));
const SalesWholesale = lazy(() => import('@sales/pages/Wholesale'));
const SalesQuotations = lazy(() => import('@sales/pages/Quotations'));
const SalesPipeline = lazy(() => import('@sales/pages/Pipeline'));
const SalesHistory = lazy(() => import('@sales/pages/History'));
const SalesCustomers = lazy(() => import('@sales/pages/Customers'));
const SalesWhatsApp = lazy(() => import('@sales/pages/WhatsApp'));
const SalesPriceList = lazy(() => import('@sales/pages/PriceList'));
const SalesCommissions = lazy(() => import('@sales/pages/Commissions'));
const SalesNotifications = lazy(() => import('@sales/pages/Notifications'));
const SalesProfile = lazy(() => import('@sales/pages/Profile'));
const SalesNotFound = lazy(() => import('@sales/pages/NotFound'));

// SaaS Tenant Onboarding lazy shell & pages (13 pages)
const OnboardingShell = lazy(() =>
  import('@onboarding/components/layout/SetupShell').then((m) => ({ default: m.SetupShell }))
);
const OnboardingWelcome = lazy(() => import('@onboarding/pages/Welcome'));
const OnboardingCompany = lazy(() => import('@onboarding/pages/Company'));
const OnboardingBranches = lazy(() => import('@onboarding/pages/Branches'));
const OnboardingCurrency = lazy(() => import('@onboarding/pages/Currency'));
const OnboardingTax = lazy(() => import('@onboarding/pages/Tax'));
const OnboardingTeam = lazy(() => import('@onboarding/pages/Team'));
const OnboardingCatalog = lazy(() => import('@onboarding/pages/Catalog'));
const OnboardingStock = lazy(() => import('@onboarding/pages/Stock'));
const OnboardingPayments = lazy(() => import('@onboarding/pages/Payments'));
const OnboardingReceipts = lazy(() => import('@onboarding/pages/Receipts'));
const OnboardingGoLive = lazy(() => import('@onboarding/pages/GoLive'));
const OnboardingLaunched = lazy(() => import('@onboarding/pages/Launched'));
const OnboardingJoin = lazy(() => import('@onboarding/pages/Join'));

// Public Tenant Online Storefront lazy shell & pages (11 pages)
const StoreShell = lazy(() =>
  import('@store/components/store/Shell').then((m) => ({ default: m.StoreShell }))
);
const StoreHome = lazy(() => import('@store/pages/Home'));
const StoreShop = lazy(() => import('@store/pages/Shop'));
const StoreProduct = lazy(() => import('@store/pages/Product'));
const StoreCart = lazy(() => import('@store/pages/Cart'));
const StoreCheckout = lazy(() => import('@store/pages/Checkout'));
const StoreTrack = lazy(() => import('@store/pages/Track'));
const StoreOrder = lazy(() =>
  import('@store/pages/Track').then((m) => ({ default: m.OrderPage }))
);
const StoreAccount = lazy(() => import('@store/pages/Account'));
const StoreLogin = lazy(() =>
  import('@store/pages/Account').then((m) => ({ default: m.LoginPage }))
);
const StoreWishlist = lazy(() =>
  import('@store/pages/Account').then((m) => ({ default: m.WishlistPage }))
);
const StoreBranches = lazy(() => import('@store/pages/Stores'));
const StoreNotFound = lazy(() => import('@store/pages/NotFound'));

// Owner Mobile App (PWA) lazy shell & pages (10 pages)
const MobileDeviceShell = lazy(async () => {
  const [{ Device }, { Outlet }] = await Promise.all([
    import('@mobile/components/mobile/Shell'),
    import('react-router'),
  ]);
  return {
    default: function MobileRoot() {
      return (
        <Device>
          <Outlet />
        </Device>
      );
    },
  };
});
const MobileAppShell = lazy(() =>
  import('@mobile/components/mobile/Shell').then((m) => ({ default: m.AppShell }))
);
const MobileHome = lazy(() => import('@mobile/pages/Home'));
const MobileBranches = lazy(() => import('@mobile/pages/Branches'));
const MobileApprovals = lazy(() => import('@mobile/pages/Approvals'));
const MobileCash = lazy(() => import('@mobile/pages/Cash'));
const MobileStock = lazy(() => import('@mobile/pages/Stock'));
const MobileAlerts = lazy(() => import('@mobile/pages/Alerts'));
const MobileReports = lazy(() => import('@mobile/pages/Reports'));
const MobileNotifications = lazy(() => import('@mobile/pages/Notifications'));
const MobileProfile = lazy(() => import('@mobile/pages/Profile'));
const MobileLogin = lazy(() => import('@mobile/pages/Login'));

// Print Studio & Document Templates lazy shell & pages (3 routes + 12 templates)
const TemplatesShell = lazy(() => import('@templates/components/Shell'));
const TemplatesGallery = lazy(() => import('@templates/pages/Gallery'));
const TemplatesStudio = lazy(() => import('@templates/pages/Studio'));
const TemplatesPrintView = lazy(() => import('@templates/pages/PrintView'));

// Subscription & Billing Portal (Owner + Super Admin Billing Console)
const BillingAppShell = lazy(() =>
  import('@billing/components/layout/AppShell').then((m) => ({ default: m.AppShell }))
);
const BillingOverview = lazy(() => import('@billing/pages/owner/Overview'));
const BillingPlans = lazy(() => import('@billing/pages/owner/Plans'));
const BillingLicenses = lazy(() => import('@billing/pages/owner/Licenses'));
const BillingAddons = lazy(() => import('@billing/pages/owner/Addons'));
const BillingUsage = lazy(() => import('@billing/pages/owner/Usage'));
const BillingInvoices = lazy(() => import('@billing/pages/owner/Invoices'));
const BillingMethods = lazy(() => import('@billing/pages/owner/Methods'));
const BillingProfile = lazy(() => import('@billing/pages/owner/Profile'));
const BillingNotifications = lazy(() => import('@billing/pages/shared/Notifications'));
const BillingSuspended = lazy(() => import('@billing/pages/shared/Suspended'));
const BillingNotFound = lazy(() => import('@billing/pages/shared/NotFound'));
const BillingAdminRevenue = lazy(() => import('@billing/pages/admin/Revenue'));
const BillingAdminSubscriptions = lazy(() => import('@billing/pages/admin/Subscriptions'));
const BillingAdminDunning = lazy(() => import('@billing/pages/admin/Dunning'));
const BillingAdminCoupons = lazy(() => import('@billing/pages/admin/Coupons'));
const BillingAdminSettings = lazy(() => import('@billing/pages/admin/Settings'));
const RecycleBinPage = lazy(() => import('@/components/shared/RecycleBinPage'));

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
    children: websiteChildRoutes,
  },
  {
    path: '/login',
    element: <PageLoader><LoginPage /></PageLoader>,
  },
  {
    path: '/super-admin',
    element: (
      <RequireAuth allowedRoles={['super_admin']}>
        <PageLoader><SuperAdminShell /></PageLoader>
      </RequireAuth>
    ),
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
      { path: 'recycle-bin', element: <PageLoader><RecycleBinPage dashboardLabel="Super Admin" /></PageLoader> },
      { path: 'profile', element: <PageLoader><SuperAdminProfile /></PageLoader> },
      { path: '*', element: <PageLoader><SuperAdminNotFound /></PageLoader> },
    ],
  },
  {
    path: '/manager',
    element: (
      <RequireAuth allowedRoles={['owner', 'manager']}>
        <PageLoader><ManagerShell /></PageLoader>
      </RequireAuth>
    ),
    children: [
      { index: true, element: <Navigate to="dashboard" replace /> },
      { path: 'dashboard', element: <PageLoader><ManagerDashboard /></PageLoader> },
      { path: 'approvals', element: <PageLoader><ManagerApprovals /></PageLoader> },
      { path: 'products', element: <PageLoader><ManagerProducts /></PageLoader> },
      { path: 'categories', element: <PageLoader><ManagerCategories /></PageLoader> },
      { path: 'brands', element: <PageLoader><ManagerBrands /></PageLoader> },
      { path: 'inventory', element: <PageLoader><ManagerInventory /></PageLoader> },
      { path: 'stock-transfers', element: <PageLoader><ManagerTransfers /></PageLoader> },
      { path: 'suppliers', element: <PageLoader><ManagerSuppliers /></PageLoader> },
      { path: 'purchases', element: <PageLoader><ManagerPurchases /></PageLoader> },
      { path: 'sales', element: <PageLoader><ManagerSales /></PageLoader> },
      { path: 'quotations', element: <PageLoader><ManagerQuotations /></PageLoader> },
      { path: 'customers', element: <PageLoader><ManagerCustomers /></PageLoader> },
      { path: 'payments', element: <PageLoader><ManagerPayments /></PageLoader> },
      { path: 'expenses', element: <PageLoader><ManagerExpenses /></PageLoader> },
      { path: 'accounting', element: <PageLoader><ManagerAccounting /></PageLoader> },
      { path: 'financial', element: <PageLoader><ManagerFinancial /></PageLoader> },
      { path: 'hr-payroll', element: <PageLoader><ManagerHrPayroll /></PageLoader> },
      { path: 'whatsapp', element: <PageLoader><ManagerWhatsApp /></PageLoader> },
      { path: 'reports', element: <PageLoader><ManagerReports /></PageLoader> },
      { path: 'branches', element: <PageLoader><ManagerBranches /></PageLoader> },
      { path: 'employees', element: <PageLoader><ManagerEmployees /></PageLoader> },
      { path: 'activity', element: <PageLoader><ManagerActivity /></PageLoader> },
      { path: 'settings', element: <PageLoader><ManagerSettings /></PageLoader> },
      { path: 'notifications', element: <PageLoader><ManagerNotifications /></PageLoader> },
      { path: 'recycle-bin', element: <PageLoader><RecycleBinPage dashboardLabel="Manager" /></PageLoader> },
      { path: 'profile', element: <PageLoader><ManagerProfile /></PageLoader> },
      { path: '*', element: <PageLoader><ManagerNotFound /></PageLoader> },
    ],
  },
  {
    path: '/cashier/customer-display/full',
    element: <PageLoader><CashierCustomerDisplay full /></PageLoader>,
  },
  {
    path: '/cashier',
    element: (
      <RequireAuth allowedRoles={['cashier', 'owner', 'manager']}>
        <PageLoader><CashierShell /></PageLoader>
      </RequireAuth>
    ),
    children: [
      { index: true, element: <Navigate to="pos" replace /> },
      { path: 'dashboard', element: <PageLoader><CashierDashboard /></PageLoader> },
      { path: 'pos', element: <PageLoader><CashierPos /></PageLoader> },
      { path: 'products', element: <PageLoader><CashierProducts /></PageLoader> },
      { path: 'sales-history', element: <PageLoader><CashierSalesHistory /></PageLoader> },
      { path: 'receipts', element: <PageLoader><CashierReceipts /></PageLoader> },
      { path: 'customers', element: <PageLoader><CashierCustomers /></PageLoader> },
      { path: 'returns', element: <PageLoader><CashierReturns /></PageLoader> },
      { path: 'shifts', element: <PageLoader><CashierShifts /></PageLoader> },
      { path: 'customer-display', element: <PageLoader><CashierCustomerDisplay /></PageLoader> },
      { path: 'notifications', element: <PageLoader><CashierNotifications /></PageLoader> },
      { path: 'recycle-bin', element: <PageLoader><RecycleBinPage dashboardLabel="Cashier" /></PageLoader> },
      { path: 'profile', element: <PageLoader><CashierProfile /></PageLoader> },
      { path: '*', element: <PageLoader><CashierNotFound /></PageLoader> },
    ],
  },
  {
    path: '/accountant',
    element: (
      <RequireAuth allowedRoles={['accountant', 'owner', 'manager']}>
        <PageLoader><AccountantShell /></PageLoader>
      </RequireAuth>
    ),
    children: [
      { index: true, element: <Navigate to="dashboard" replace /> },
      { path: 'dashboard', element: <PageLoader><AccountantDashboard /></PageLoader> },
      { path: 'accounts', element: <PageLoader><AccountantAccounts /></PageLoader> },
      { path: 'journals', element: <PageLoader><AccountantJournals /></PageLoader> },
      { path: 'expenses', element: <PageLoader><AccountantExpenses /></PageLoader> },
      { path: 'payments', element: <PageLoader><AccountantPayments /></PageLoader> },
      { path: 'banking', element: <PageLoader><AccountantBanking /></PageLoader> },
      { path: 'payroll', element: <PageLoader><AccountantPayroll /></PageLoader> },
      { path: 'reports', element: <PageLoader><AccountantReports /></PageLoader> },
      { path: 'budgets', element: <PageLoader><AccountantBudgets /></PageLoader> },
      { path: 'tax-zakat', element: <PageLoader><AccountantTaxZakat /></PageLoader> },
      { path: 'period-close', element: <PageLoader><AccountantPeriodClose /></PageLoader> },
      { path: 'notifications', element: <PageLoader><AccountantNotifications /></PageLoader> },
      { path: 'recycle-bin', element: <PageLoader><RecycleBinPage dashboardLabel="Accountant" /></PageLoader> },
      { path: 'profile', element: <PageLoader><AccountantProfile /></PageLoader> },
      { path: '*', element: <PageLoader><AccountantNotFound /></PageLoader> },
    ],
  },
  {
    path: '/inventory',
    element: (
      <RequireAuth allowedRoles={['inventory', 'owner', 'manager']}>
        <PageLoader><InventoryShell /></PageLoader>
      </RequireAuth>
    ),
    children: [
      { index: true, element: <Navigate to="dashboard" replace /> },
      { path: 'dashboard', element: <PageLoader><InventoryDashboard /></PageLoader> },
      { path: 'products', element: <PageLoader><InventoryProducts /></PageLoader> },
      { path: 'stock', element: <PageLoader><InventoryStock /></PageLoader> },
      { path: 'transfers', element: <PageLoader><InventoryTransfers /></PageLoader> },
      { path: 'stock-count', element: <PageLoader><InventoryStockCount /></PageLoader> },
      { path: 'warehouse', element: <PageLoader><InventoryWarehouse /></PageLoader> },
      { path: 'purchases', element: <PageLoader><InventoryPurchases /></PageLoader> },
      { path: 'suppliers', element: <PageLoader><InventorySuppliers /></PageLoader> },
      { path: 'alerts', element: <PageLoader><InventoryAlerts /></PageLoader> },
      { path: 'reports', element: <PageLoader><InventoryReports /></PageLoader> },
      { path: 'notifications', element: <PageLoader><InventoryNotifications /></PageLoader> },
      { path: 'recycle-bin', element: <PageLoader><RecycleBinPage dashboardLabel="Inventory Manager" /></PageLoader> },
      { path: 'profile', element: <PageLoader><InventoryProfile /></PageLoader> },
      { path: '*', element: <PageLoader><InventoryNotFound /></PageLoader> },
    ],
  },
  {
    path: '/sales',
    element: (
      <RequireAuth allowedRoles={['sales', 'owner', 'manager']}>
        <PageLoader><SalesShell /></PageLoader>
      </RequireAuth>
    ),
    children: [
      { index: true, element: <Navigate to="dashboard" replace /> },
      { path: 'dashboard', element: <PageLoader><SalesDashboard /></PageLoader> },
      { path: 'wholesale', element: <PageLoader><SalesWholesale /></PageLoader> },
      { path: 'quotations', element: <PageLoader><SalesQuotations /></PageLoader> },
      { path: 'pipeline', element: <PageLoader><SalesPipeline /></PageLoader> },
      { path: 'history', element: <PageLoader><SalesHistory /></PageLoader> },
      { path: 'customers', element: <PageLoader><SalesCustomers /></PageLoader> },
      { path: 'whatsapp', element: <PageLoader><SalesWhatsApp /></PageLoader> },
      { path: 'price-list', element: <PageLoader><SalesPriceList /></PageLoader> },
      { path: 'commissions', element: <PageLoader><SalesCommissions /></PageLoader> },
      { path: 'notifications', element: <PageLoader><SalesNotifications /></PageLoader> },
      { path: 'recycle-bin', element: <PageLoader><RecycleBinPage dashboardLabel="Sales Person" /></PageLoader> },
      { path: 'profile', element: <PageLoader><SalesProfile /></PageLoader> },
      { path: '*', element: <PageLoader><SalesNotFound /></PageLoader> },
    ],
  },
  {
    path: '/welcome',
    element: <PageLoader><OnboardingWelcome /></PageLoader>,
  },
  {
    path: '/setup',
    element: <PageLoader><OnboardingShell /></PageLoader>,
    children: [
      { index: true, element: <Navigate to="/setup/company" replace /> },
      { path: 'company', element: <PageLoader><OnboardingCompany /></PageLoader> },
      { path: 'branches', element: <PageLoader><OnboardingBranches /></PageLoader> },
      { path: 'currency', element: <PageLoader><OnboardingCurrency /></PageLoader> },
      { path: 'tax', element: <PageLoader><OnboardingTax /></PageLoader> },
      { path: 'team', element: <PageLoader><OnboardingTeam /></PageLoader> },
      { path: 'catalog', element: <PageLoader><OnboardingCatalog /></PageLoader> },
      { path: 'stock', element: <PageLoader><OnboardingStock /></PageLoader> },
      { path: 'payments', element: <PageLoader><OnboardingPayments /></PageLoader> },
      { path: 'receipts', element: <PageLoader><OnboardingReceipts /></PageLoader> },
      { path: 'golive', element: <PageLoader><OnboardingGoLive /></PageLoader> },
    ],
  },
  {
    path: '/launched',
    element: <PageLoader><OnboardingLaunched /></PageLoader>,
  },
  {
    path: '/join/:code',
    element: <PageLoader><OnboardingJoin /></PageLoader>,
  },
  {
    path: '/store',
    element: <PageLoader><StoreShell /></PageLoader>,
    children: [
      { index: true, element: <PageLoader><StoreHome /></PageLoader> },
      { path: 'shop', element: <PageLoader><StoreShop /></PageLoader> },
      { path: 'p/:slug', element: <PageLoader><StoreProduct /></PageLoader> },
      { path: 'cart', element: <PageLoader><StoreCart /></PageLoader> },
      { path: 'checkout', element: <PageLoader><StoreCheckout /></PageLoader> },
      { path: 'track', element: <PageLoader><StoreTrack /></PageLoader> },
      { path: 'order/:id', element: <PageLoader><StoreOrder /></PageLoader> },
      { path: 'account', element: <PageLoader><StoreAccount /></PageLoader> },
      { path: 'login', element: <PageLoader><StoreLogin /></PageLoader> },
      { path: 'wishlist', element: <PageLoader><StoreWishlist /></PageLoader> },
      { path: 'stores', element: <PageLoader><StoreBranches /></PageLoader> },
      { path: '*', element: <PageLoader><StoreNotFound /></PageLoader> },
    ],
  },
  {
    path: '/mobile',
    element: (
      <RequireAuth allowedRoles={['owner', 'manager', 'super_admin']}>
        <PageLoader><MobileDeviceShell /></PageLoader>
      </RequireAuth>
    ),
    children: [
      { path: 'login', element: <PageLoader><MobileLogin /></PageLoader> },
      {
        element: <PageLoader><MobileAppShell /></PageLoader>,
        children: [
          { index: true, element: <PageLoader><MobileHome /></PageLoader> },
          { path: 'branches', element: <PageLoader><MobileBranches /></PageLoader> },
          { path: 'approvals', element: <PageLoader><MobileApprovals /></PageLoader> },
          { path: 'cash', element: <PageLoader><MobileCash /></PageLoader> },
          { path: 'stock', element: <PageLoader><MobileStock /></PageLoader> },
          { path: 'alerts', element: <PageLoader><MobileAlerts /></PageLoader> },
          { path: 'reports', element: <PageLoader><MobileReports /></PageLoader> },
          { path: 'notifications', element: <PageLoader><MobileNotifications /></PageLoader> },
          { path: 'profile', element: <PageLoader><MobileProfile /></PageLoader> },
        ],
      },
      { path: '*', element: <Navigate to="/mobile" replace /> },
    ],
  },
  {
    path: '/templates/print/:id',
    element: <PageLoader><TemplatesPrintView /></PageLoader>,
  },
  {
    path: '/templates',
    element: <PageLoader><TemplatesShell /></PageLoader>,
    children: [
      { index: true, element: <PageLoader><TemplatesGallery /></PageLoader> },
      { path: 't/:id', element: <PageLoader><TemplatesStudio /></PageLoader> },
      { path: '*', element: <Navigate to="/templates" replace /> },
    ],
  },
  {
    path: '/suspended',
    element: <PageLoader><BillingSuspended /></PageLoader>,
  },
  {
    path: '/billing/admin',
    element: (
      <RequireAuth allowedRoles={['super_admin']}>
        <PageLoader><BillingAppShell role="super_admin" /></PageLoader>
      </RequireAuth>
    ),
    children: [
      { index: true, element: <Navigate to="revenue" replace /> },
      { path: 'revenue', element: <PageLoader><BillingAdminRevenue /></PageLoader> },
      { path: 'subscriptions', element: <PageLoader><BillingAdminSubscriptions /></PageLoader> },
      { path: 'dunning', element: <PageLoader><BillingAdminDunning /></PageLoader> },
      { path: 'coupons', element: <PageLoader><BillingAdminCoupons /></PageLoader> },
      { path: 'settings', element: <PageLoader><BillingAdminSettings /></PageLoader> },
      { path: 'notifications', element: <PageLoader><BillingNotifications /></PageLoader> },
      { path: '*', element: <PageLoader><BillingNotFound /></PageLoader> },
    ],
  },
  {
    path: '/billing',
    element: (
      <RequireAuth allowedRoles={['owner', 'manager', 'super_admin']}>
        <PageLoader><BillingAppShell role="owner" /></PageLoader>
      </RequireAuth>
    ),
    children: [
      { index: true, element: <PageLoader><BillingOverview /></PageLoader> },
      { path: 'plans', element: <PageLoader><BillingPlans /></PageLoader> },
      { path: 'licenses', element: <PageLoader><BillingLicenses /></PageLoader> },
      { path: 'addons', element: <PageLoader><BillingAddons /></PageLoader> },
      { path: 'usage', element: <PageLoader><BillingUsage /></PageLoader> },
      { path: 'invoices', element: <PageLoader><BillingInvoices /></PageLoader> },
      { path: 'payment-methods', element: <PageLoader><BillingMethods /></PageLoader> },
      { path: 'notifications', element: <PageLoader><BillingNotifications /></PageLoader> },
      { path: 'profile', element: <PageLoader><BillingProfile /></PageLoader> },
      { path: '*', element: <PageLoader><BillingNotFound /></PageLoader> },
    ],
  },
]);
