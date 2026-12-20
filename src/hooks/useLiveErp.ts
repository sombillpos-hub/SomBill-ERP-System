// Centralized React Query hooks connecting all SomBill ERP dashboards to the live Fastify + Supabase API.
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { sombillApi } from '@/lib/sombill-api';
import { useSession } from '@/stores/session';

export interface PlatformOverview {
  tenants: Record<string, number>;
  mrr: number;
  arr: number;
  plans: Array<{ plan: string; n: number; mrr: number }>;
  signups: Array<{ month: string; n: number }>;
  invoices: Array<{ status: string; n: number; amount: number }>;
  inquiries: Record<string, number>;
}

export interface LiveApproval {
  id: string;
  number: string;
  kind: 'return' | 'discount' | 'transfer' | 'expense' | 'credit' | 'price';
  title: string;
  detail: string;
  amount: number;
  urgent: boolean;
  status: 'pending' | 'approved' | 'rejected' | 'cancelled';
  requestedByName?: string;
  branch?: string;
  createdAt: string;
  canDecide?: boolean;
}

export interface DashboardOverview {
  today: { sales: number; orders: number; profit: number; cash: number; mobile: number };
  mtd: { sales: number; orders: number; profit: number; expenses: number };
  branches: Array<{ id: string; code: string; name: string; sales: number; orders: number; target?: number }>;
  daily: Array<{ date: string; total: number; orders: number; cash: number; mobile: number; expenses?: number }>;
  paymentMix: Array<{ method: string; total: number }>;
  topProducts: Array<{ id: string; name: string; qty: number; revenue: number }>;
  receivables: number;
  payables: number;
  stockValue: number;
  pendingApprovals: number;
}

export interface LiveTenant {
  id: string;
  slug: string;
  name: string;
  industry?: string | null;
  city?: string | null;
  planId: 'starter' | 'pro' | 'enterprise';
  status: 'active' | 'trial' | 'suspended' | 'pending';
  mrr?: number;
  ownerName?: string | null;
  ownerEmail?: string | null;
  branchesCount?: number;
  usersCount?: number;
  productsCount?: number;
  createdAt?: string;
}

export function usePlatformOverview() {
  const isAuthed = useSession((s) => s.isAuthenticated && s.user?.role === 'super_admin');
  return useQuery({
    queryKey: ['platform', 'overview'],
    queryFn: () => sombillApi.get<PlatformOverview>('/platform/overview'),
    enabled: isAuthed,
    staleTime: 30_000,
    retry: 1,
  });
}

export function usePlatformTenants(params?: { q?: string; status?: string; plan?: string }) {
  const isAuthed = useSession((s) => s.isAuthenticated && s.user?.role === 'super_admin');
  return useQuery({
    queryKey: ['platform', 'tenants', params],
    queryFn: () =>
      sombillApi.get<{ items: LiveTenant[]; total: number }>('/platform/tenants', {
        limit: 100,
        ...params,
      }),
    enabled: isAuthed,
    staleTime: 30_000,
    retry: 1,
  });
}

export function useUpdateTenantStatus() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, status }: { id: string; status: 'active' | 'suspended' | 'trial' | 'pending' }) =>
      sombillApi.patch(`/platform/tenants/${id}`, { status }),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ['platform'] });
    },
  });
}

export function useCreatePlatformTenant() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: {
      name: string;
      industry: string;
      city: string;
      plan: 'starter' | 'pro' | 'enterprise';
      ownerName: string;
      ownerEmail: string;
      ownerPhone: string;
      tempPassword: string;
      status: 'trial' | 'active';
    }) => sombillApi.post<LiveTenant>('/platform/tenants', payload),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ['platform'] });
    },
  });
}

export function useCreateProduct() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: Record<string, unknown>) =>
      sombillApi.post<Record<string, unknown>>('/catalog/products', payload),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ['catalog'] });
      void qc.invalidateQueries({ queryKey: ['inventory'] });
    },
  });
}

export function useLiveCustomers(q?: string) {
  const isAuthed = useSession((s) => s.isAuthenticated);
  return useQuery({
    queryKey: ['customers', q ?? ''],
    queryFn: () =>
      sombillApi.get<{ items: Array<Record<string, unknown>>; total: number }>('/customers', {
        limit: 100,
        q,
      }),
    enabled: isAuthed,
    staleTime: 20_000,
    retry: 1,
  });
}

export function useCreateCustomer() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: Record<string, unknown>) =>
      sombillApi.post<Record<string, unknown>>('/customers', payload),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ['customers'] });
    },
  });
}

export function useLiveTransfers() {
  const isAuthed = useSession((s) => s.isAuthenticated);
  return useQuery({
    queryKey: ['inventory', 'transfers'],
    queryFn: () =>
      sombillApi.get<{ items: Array<Record<string, unknown>>; total: number }>(
        '/inventory/transfers',
        { limit: 100 }
      ),
    enabled: isAuthed,
    staleTime: 20_000,
    retry: 1,
  });
}

export function useCreateTransfer() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: Record<string, unknown>) =>
      sombillApi.post<Record<string, unknown>>('/inventory/transfers', payload),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ['inventory'] });
    },
  });
}

export function useTransferAction() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      action,
      body,
    }: {
      id: string;
      action: 'approve' | 'dispatch' | 'receive' | 'cancel';
      body?: Record<string, unknown>;
    }) => sombillApi.post(`/inventory/transfers/${id}/${action}`, body ?? {}),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ['inventory'] });
      void qc.invalidateQueries({ queryKey: ['approvals'] });
    },
  });
}

export function useDashboardOverview(branchId?: string) {
  const isAuthed = useSession((s) => s.isAuthenticated);
  return useQuery({
    queryKey: ['dashboard', 'overview', branchId ?? 'all'],
    queryFn: () =>
      sombillApi.get<DashboardOverview>(
        '/dashboard/overview',
        branchId && branchId !== 'all' ? { branchId } : undefined
      ),
    enabled: isAuthed,
    staleTime: 30_000,
    retry: 1,
  });
}

export function useLiveApprovals() {
  const isAuthed = useSession((s) => s.isAuthenticated);
  return useQuery({
    queryKey: ['approvals'],
    queryFn: () => sombillApi.get<LiveApproval[]>('/approvals'),
    enabled: isAuthed,
    staleTime: 15_000,
    retry: 1,
  });
}

export function useDecideApproval() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      decision,
      note,
    }: {
      id: string;
      decision: 'approved' | 'rejected';
      note?: string;
    }) => sombillApi.post(`/approvals/${id}/decide`, { decision, note }),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ['approvals'] });
      void qc.invalidateQueries({ queryKey: ['dashboard'] });
    },
  });
}

export function useCashierDashboard() {
  const isAuthed = useSession((s) => s.isAuthenticated);
  return useQuery({
    queryKey: ['dashboard', 'cashier'],
    queryFn: () => sombillApi.get<Record<string, unknown>>('/dashboard/cashier'),
    enabled: isAuthed,
    staleTime: 20_000,
    retry: 1,
  });
}

export function useCurrentShift() {
  const isAuthed = useSession((s) => s.isAuthenticated);
  return useQuery({
    queryKey: ['pos', 'shift', 'current'],
    queryFn: () => sombillApi.get<Record<string, unknown> | null>('/pos/shifts/current'),
    enabled: isAuthed,
    staleTime: 15_000,
    retry: 1,
  });
}

export function useCreatePosSale() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: Record<string, unknown>) => sombillApi.post('/pos/sales', payload),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ['sales'] });
      void qc.invalidateQueries({ queryKey: ['dashboard'] });
      void qc.invalidateQueries({ queryKey: ['inventory'] });
      void qc.invalidateQueries({ queryKey: ['pos'] });
    },
  });
}

export function useSalesRepDashboard() {
  const isAuthed = useSession((s) => s.isAuthenticated);
  return useQuery({
    queryKey: ['dashboard', 'sales-rep'],
    queryFn: () => sombillApi.get<Record<string, unknown>>('/dashboard/sales-rep'),
    enabled: isAuthed,
    staleTime: 20_000,
    retry: 1,
  });
}

export function useLiveProducts(q?: string) {
  const isAuthed = useSession((s) => s.isAuthenticated);
  return useQuery({
    queryKey: ['catalog', 'products', q ?? ''],
    queryFn: () =>
      sombillApi.get<{ items: Array<Record<string, unknown>>; total: number }>('/catalog/products', {
        limit: 100,
        q,
      }),
    enabled: isAuthed,
    staleTime: 30_000,
    retry: 1,
  });
}

export function useLiveStock() {
  const isAuthed = useSession((s) => s.isAuthenticated);
  return useQuery({
    queryKey: ['inventory', 'stock'],
    queryFn: () =>
      sombillApi.get<{ items: Array<Record<string, unknown>>; total: number }>('/inventory/stock', {
        limit: 100,
      }),
    enabled: isAuthed,
    staleTime: 20_000,
    retry: 1,
  });
}

export function useLiveAccounts() {
  const isAuthed = useSession((s) => s.isAuthenticated);
  return useQuery({
    queryKey: ['accounting', 'accounts'],
    queryFn: () =>
      sombillApi.get<{ items: Array<Record<string, unknown>>; total: number }>(
        '/accounting/accounts',
        { limit: 100 }
      ),
    enabled: isAuthed,
    staleTime: 30_000,
    retry: 1,
  });
}

export function useLiveSales(limit = 50) {
  const isAuthed = useSession((s) => s.isAuthenticated);
  return useQuery({
    queryKey: ['sales', limit],
    queryFn: () =>
      sombillApi.get<{ items: Array<Record<string, unknown>>; total: number }>('/sales', { limit }),
    enabled: isAuthed,
    staleTime: 20_000,
    retry: 1,
  });
}

export function usePublicSignup() {
  return useMutation({
    mutationFn: (payload: {
      companyName: string;
      ownerName: string;
      email: string;
      phone: string;
      password: string;
      city?: string;
      industry?: string;
      planId?: 'starter' | 'pro' | 'enterprise';
    }) => sombillApi.post('/public/tenants', payload),
  });
}

export function usePublicInquiry() {
  return useMutation({
    mutationFn: (payload: {
      name: string;
      email?: string;
      phone?: string;
      company?: string;
      message?: string;
      source?: string;
    }) => sombillApi.post('/public/inquiries', payload),
  });
}
