import 'dotenv/config'
import { z } from 'zod'

const schema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().default(4000),
  DATABASE_URL: z.string().url(),
  JWT_SECRET: z.string().min(32, 'JWT_SECRET must be at least 32 characters'),
  ACCESS_TOKEN_TTL: z.string().default('15m'),
  REFRESH_TOKEN_DAYS: z.coerce.number().default(30),
  CORS_ORIGINS: z.string().default('http://localhost:5173'),
  OTP_PROVIDER: z.enum(['console', 'hormuud', 'whatsapp']).default('console'),
  OTP_ECHO: z.stringbool().default(false),
  WHATSAPP_PROVIDER: z.enum(['console', 'cloud']).default('console'),
  WHATSAPP_TOKEN: z.string().optional(),
  WHATSAPP_PHONE_ID: z.string().optional(),
})

export const env = schema.parse(process.env)
export const isProd = env.NODE_ENV === 'production'
