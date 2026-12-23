ALTER TABLE "organizations" ADD COLUMN IF NOT EXISTS "subscription_expires_at" timestamp with time zone DEFAULT (now() + interval '365 days');
--> statement-breakpoint
ALTER TABLE "organizations" ADD COLUMN IF NOT EXISTS "grace_days" integer DEFAULT 3 NOT NULL;
--> statement-breakpoint
ALTER TABLE "organizations" ADD COLUMN IF NOT EXISTS "enabled_modules" jsonb DEFAULT '{"pos":true,"accounting":true,"hr":true,"warehouse":true,"sales":true,"ai":true}'::jsonb NOT NULL;
