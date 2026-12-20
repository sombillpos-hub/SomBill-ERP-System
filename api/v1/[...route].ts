// Single Vercel Serverless catch-all function hosting the entire SomBill Fastify 5 API (/api/v1/*).
// Counts as ONLY 1 Serverless Function on Vercel Hobby (total = 2 with /api/health).
import type { IncomingMessage, ServerResponse } from 'node:http';
// @ts-expect-error Pre-bundled ESM Fastify app built from backend/src/app.ts via `npm run build:api`
import { buildApp } from '../_server/app.mjs';

interface FastifyAppLike {
  ready(): Promise<void>;
  server: {
    emit(event: 'request', req: IncomingMessage, res: ServerResponse): void;
  };
}

let appPromise: Promise<FastifyAppLike> | null = null;

async function getApp(): Promise<FastifyAppLike> {
  if (!appPromise) {
    appPromise = (async () => {
      const app = (await buildApp({ logger: false })) as FastifyAppLike;
      await app.ready();
      return app;
    })();
  }
  return appPromise;
}

export default async function handler(req: IncomingMessage, res: ServerResponse): Promise<void> {
  const app = await getApp();
  app.server.emit('request', req, res);
}
