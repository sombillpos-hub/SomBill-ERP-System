-- 019_create_notifications_whatsapp_otp.sql
-- Real-time in-app notifications (Manager & Cashier), WhatsApp messaging logs,
-- secure hashed password-reset OTPs, and public website inquiries.

-- =============================================================================
-- 1. Real-Time In-App Notifications (Manager & Cashier)
-- =============================================================================
create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  recipient_id uuid not null references public.profiles(id) on delete cascade,
  type text not null check (
    type in (
      'low_stock',
      'return_request',
      'return_decision',
      'wholesale_sale',
      'payment_received',
      'website_inquiry',
      'whatsapp_failed',
      'system_alert'
    )
  ),
  title text not null,
  message text not null,
  severity text not null default 'info' check (severity in ('info', 'success', 'warning', 'critical')),
  entity_type text,
  entity_id uuid,
  is_read boolean not null default false,
  read_at timestamptz,
  created_at timestamptz not null default now()
);

create index if not exists idx_notifications_recipient_id on public.notifications (recipient_id);
create index if not exists idx_notifications_recipient_unread
  on public.notifications (recipient_id, is_read, created_at desc);

-- =============================================================================
-- 2. WhatsApp Messaging Log (Receipts, Debt Reminders, Order Alerts)
-- =============================================================================
create table if not exists public.whatsapp_messages (
  id uuid primary key default gen_random_uuid(),
  recipient_phone text not null,
  recipient_name text,
  customer_id uuid references public.customers(id) on delete set null,
  supplier_id uuid references public.suppliers(id) on delete set null,
  sale_id uuid references public.sales(id) on delete set null,
  message_type text not null check (
    message_type in ('receipt', 'payment_reminder', 'order_confirmation', 'promotion', 'custom')
  ),
  template_name text,
  message_body text not null,
  status text not null default 'queued' check (
    status in ('queued', 'sent', 'delivered', 'read', 'failed')
  ),
  provider_message_id text,
  error_message text,
  sent_by uuid references public.profiles(id) on delete set null,
  sent_at timestamptz,
  created_at timestamptz not null default now()
);

create index if not exists idx_whatsapp_messages_customer_id on public.whatsapp_messages (customer_id) where customer_id is not null;
create index if not exists idx_whatsapp_messages_supplier_id on public.whatsapp_messages (supplier_id) where supplier_id is not null;
create index if not exists idx_whatsapp_messages_sale_id on public.whatsapp_messages (sale_id) where sale_id is not null;
create index if not exists idx_whatsapp_messages_sent_by on public.whatsapp_messages (sent_by);
create index if not exists idx_whatsapp_messages_status on public.whatsapp_messages (status);
create index if not exists idx_whatsapp_messages_created_at on public.whatsapp_messages (created_at desc);

-- =============================================================================
-- 3. Password Reset & Verification OTPs (Server-only, SHA-256 hashed)
-- =============================================================================
create table if not exists public.password_reset_otps (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  email text not null,
  purpose text not null default 'password_reset' check (
    purpose in ('password_reset', 'email_verification')
  ),
  otp_hash text not null,
  attempts integer not null default 0 check (attempts >= 0),
  max_attempts integer not null default 5 check (max_attempts > 0),
  expires_at timestamptz not null,
  verified_at timestamptz,
  used_at timestamptz,
  created_at timestamptz not null default now()
);

create index if not exists idx_password_reset_otps_user_id on public.password_reset_otps (user_id);
create index if not exists idx_password_reset_otps_email_purpose on public.password_reset_otps (email, purpose, created_at desc);
create index if not exists idx_password_reset_otps_expires_at on public.password_reset_otps (expires_at);

-- =============================================================================
-- 4. Public Website Inquiries (Wholesale & General Contact)
-- =============================================================================
create table if not exists public.website_inquiries (
  id uuid primary key default gen_random_uuid(),
  inquiry_type text not null default 'general' check (inquiry_type in ('general', 'wholesale')),
  full_name text not null,
  business_name text,
  phone text not null,
  email text,
  message text not null,
  status text not null default 'new' check (status in ('new', 'contacted', 'converted', 'archived')),
  handled_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_website_inquiries_status on public.website_inquiries (status);
create index if not exists idx_website_inquiries_handled_by on public.website_inquiries (handled_by);
create index if not exists idx_website_inquiries_created_at on public.website_inquiries (created_at desc);

drop trigger if exists trg_website_inquiries_updated_at on public.website_inquiries;
create trigger trg_website_inquiries_updated_at
  before update on public.website_inquiries
  for each row
  execute function public.set_updated_at();

-- =============================================================================
-- 5. Row Level Security & Supabase Realtime Publication
-- =============================================================================
alter table public.notifications enable row level security;
alter table public.whatsapp_messages enable row level security;
alter table public.password_reset_otps enable row level security;
alter table public.website_inquiries enable row level security;

-- Notifications: users read & mark-as-read ONLY their own notifications
create policy "notifications_select_own"
  on public.notifications for select
  to authenticated
  using (
    (select private.is_active_staff())
    and recipient_id = (select auth.uid())
  );

create policy "notifications_update_own"
  on public.notifications for update
  to authenticated
  using (
    (select private.is_active_staff())
    and recipient_id = (select auth.uid())
  )
  with check (
    (select private.is_active_staff())
    and recipient_id = (select auth.uid())
  );

create policy "notifications_insert_manager"
  on public.notifications for insert
  to authenticated
  with check ((select private.is_manager()));

-- WhatsApp Messages: Manager full access; Cashier can only view/log own receipt messages
create policy "whatsapp_messages_manage_manager"
  on public.whatsapp_messages for all
  to authenticated
  using ((select private.is_manager()))
  with check ((select private.is_manager()));

create policy "whatsapp_messages_select_own_cashier_receipts"
  on public.whatsapp_messages for select
  to authenticated
  using (
    (select private.is_cashier())
    and sent_by = (select auth.uid())
    and message_type = 'receipt'
  );

create policy "whatsapp_messages_insert_own_cashier_receipts"
  on public.whatsapp_messages for insert
  to authenticated
  with check (
    (select private.is_cashier())
    and sent_by = (select auth.uid())
    and message_type = 'receipt'
  );

-- password_reset_otps: NO client policies — strictly server-side service-role access only!

-- Website Inquiries: Manager only (public submissions routed via rate-limited /api/public/inquiries)
create policy "website_inquiries_manage_manager"
  on public.website_inquiries for all
  to authenticated
  using ((select private.is_manager()))
  with check ((select private.is_manager()));

-- Enable Supabase Realtime on public.notifications for instant Manager & Cashier alerts
do $$
begin
  if exists (select 1 from pg_publication where pubname = 'supabase_realtime') then
    alter publication supabase_realtime add table public.notifications;
  end if;
exception
  when duplicate_object then null;
end;
$$;
