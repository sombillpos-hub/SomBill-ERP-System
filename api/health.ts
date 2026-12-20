// GET /api/health — Production health-check endpoint for SomBill ERP System on Vercel.
import type { VercelRequest, VercelResponse } from '@vercel/node';

export default function handler(req: VercelRequest, res: VercelResponse): void {
  res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate');
  res.setHeader('X-Content-Type-Options', 'nosniff');

  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    res.status(405).json({
      success: false,
      error: { code: 'METHOD_NOT_ALLOWED', message: 'Only GET is allowed' },
    });
    return;
  }

  const supabaseConfigured = Boolean(
    (process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL) &&
      (process.env.SUPABASE_ANON_KEY || process.env.VITE_SUPABASE_ANON_KEY)
  );
  const serviceKeyConfigured = Boolean(process.env.SUPABASE_SERVICE_ROLE_KEY);

  res.status(200).json({
    success: true,
    data: {
      status: 'ok',
      service: 'sombill-erp-system',
      version: '0.1.0',
      supabase: {
        configured: supabaseConfigured,
        serviceKeyConfigured,
      },
      timestamp: new Date().toISOString(),
    },
  });
}
