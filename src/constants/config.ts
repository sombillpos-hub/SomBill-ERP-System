// Frontend application configuration and safe VITE_* environment variable access.

export const APP_CONFIG = {
  appName: import.meta.env.VITE_APP_NAME || 'Shoes Business Management System',
  apiBaseUrl: import.meta.env.VITE_API_BASE_URL || '/api',
  supabaseUrl: import.meta.env.VITE_SUPABASE_URL || '',
  supabaseAnonKey: import.meta.env.VITE_SUPABASE_ANON_KEY || '',
} as const;

export function isSupabaseConfigured(): boolean {
  return (
    Boolean(APP_CONFIG.supabaseUrl) &&
    Boolean(APP_CONFIG.supabaseAnonKey) &&
    !APP_CONFIG.supabaseUrl.includes('your-project-ref')
  );
}
