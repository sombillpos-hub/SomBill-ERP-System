// GET /api/health — Production health-check endpoint for SomBill ERP System on Vercel.
import { createProtectedHandler } from './_lib/security';
import { sendSuccess } from './_lib/response';

export default createProtectedHandler(
  {
    methods: ['GET'],
    requireAuth: false,
    rateLimit: { maxRequests: 60, windowMs: 60_000 },
  },
  ({ res }) => {
    sendSuccess(res, {
      status: 'ok',
      service: 'sombill-erp-system',
      version: '0.1.0',
      timestamp: new Date().toISOString(),
    });
  }
);
