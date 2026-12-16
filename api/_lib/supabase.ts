// Server-side Supabase client factories.
// - createSupabaseUserClient: uses Anon key + user Bearer JWT so PostgreSQL RLS is enforced.
// - createSupabaseAdminClient: uses Service Role key ONLY for privileged server operations (never expose to frontend).
import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { getServerEnv } from './env';

export function createSupabaseUserClient(accessToken: string): SupabaseClient {
  const env = getServerEnv();
  return createClient(env.SUPABASE_URL, env.SUPABASE_ANON_KEY, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
    global: {
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    },
  });
}

export function createSupabaseAdminClient(): SupabaseClient {
  const env = getServerEnv();
  return createClient(env.SUPABASE_URL, env.SUPABASE_SERVICE_ROLE_KEY, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  });
}
