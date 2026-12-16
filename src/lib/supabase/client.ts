// Browser-side Supabase client (uses public VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY only).
import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { APP_CONFIG } from '@/constants/config';

let browserClient: SupabaseClient | null = null;

export function getSupabaseClient(): SupabaseClient {
  if (!browserClient) {
    browserClient = createClient(
      APP_CONFIG.supabaseUrl || 'https://placeholder.supabase.co',
      APP_CONFIG.supabaseAnonKey || 'placeholder-anon-key',
      {
        auth: {
          persistSession: true,
          autoRefreshToken: true,
          detectSessionInUrl: true,
        },
      }
    );
  }
  return browserClient;
}
