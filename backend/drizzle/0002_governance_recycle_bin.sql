CREATE TABLE IF NOT EXISTS "recycle_bin" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"org_id" uuid,
	"branch_id" uuid,
	"entity_type" text NOT NULL,
	"entity_id" text NOT NULL,
	"label" text NOT NULL,
	"subtitle" text,
	"module" text NOT NULL,
	"payload" jsonb DEFAULT '{}'::jsonb NOT NULL,
	"deleted_by" uuid,
	"deleted_by_name" text,
	"deleted_at" timestamp with time zone DEFAULT now() NOT NULL,
	"restored_at" timestamp with time zone,
	"restored_by" uuid
);
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "recycle_bin_org_idx" ON "recycle_bin" USING btree ("org_id","deleted_at");
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "recycle_bin_entity_idx" ON "recycle_bin" USING btree ("entity_type","restored_at");
