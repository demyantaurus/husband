import { MigrateDownArgs, MigrateUpArgs, sql } from '@payloadcms/db-postgres'

/**
 * Incremental migration: push collections + locked-documents rel columns.
 * Idempotent so it is safe on Docker (schema may already exist from seed push) and on Vercel.
 */
export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
  DO $$ BEGIN
    CREATE TYPE "public"."enum_push_campaigns_audience" AS ENUM('all', 'pwa', 'browser');
  EXCEPTION WHEN duplicate_object THEN NULL;
  END $$;

  DO $$ BEGIN
    CREATE TYPE "public"."enum_push_campaigns_status" AS ENUM('draft', 'sending', 'sent');
  EXCEPTION WHEN duplicate_object THEN NULL;
  END $$;

  CREATE TABLE IF NOT EXISTS "push_campaigns" (
    "id" serial PRIMARY KEY NOT NULL,
    "title" varchar NOT NULL,
    "body" varchar NOT NULL,
    "url" varchar DEFAULT '/',
    "image_id" integer,
    "audience" "enum_push_campaigns_audience" DEFAULT 'all' NOT NULL,
    "ttl_hours" numeric DEFAULT 24,
    "status" "enum_push_campaigns_status" DEFAULT 'draft',
    "sent_count" numeric DEFAULT 0,
    "failed_count" numeric DEFAULT 0,
    "removed_count" numeric DEFAULT 0,
    "sent_at" timestamp(3) with time zone,
    "updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
    "created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );

  CREATE TABLE IF NOT EXISTS "push_subscriptions" (
    "id" serial PRIMARY KEY NOT NULL,
    "endpoint" varchar NOT NULL,
    "p256dh" varchar NOT NULL,
    "auth" varchar NOT NULL,
    "os" varchar,
    "browser" varchar,
    "is_pwa" boolean DEFAULT false,
    "last_seen_at" timestamp(3) with time zone,
    "updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
    "created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );

  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN IF NOT EXISTS "push_campaigns_id" integer;
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN IF NOT EXISTS "push_subscriptions_id" integer;

  DO $$ BEGIN
    ALTER TABLE "push_campaigns" ADD CONSTRAINT "push_campaigns_image_id_media_id_fk"
      FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  EXCEPTION WHEN duplicate_object THEN NULL;
  END $$;

  DO $$ BEGIN
    ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_push_campaigns_fk"
      FOREIGN KEY ("push_campaigns_id") REFERENCES "public"."push_campaigns"("id") ON DELETE cascade ON UPDATE no action;
  EXCEPTION WHEN duplicate_object THEN NULL;
  END $$;

  DO $$ BEGIN
    ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_push_subscriptions_fk"
      FOREIGN KEY ("push_subscriptions_id") REFERENCES "public"."push_subscriptions"("id") ON DELETE cascade ON UPDATE no action;
  EXCEPTION WHEN duplicate_object THEN NULL;
  END $$;

  CREATE INDEX IF NOT EXISTS "push_campaigns_image_idx" ON "push_campaigns" USING btree ("image_id");
  CREATE INDEX IF NOT EXISTS "push_campaigns_updated_at_idx" ON "push_campaigns" USING btree ("updated_at");
  CREATE INDEX IF NOT EXISTS "push_campaigns_created_at_idx" ON "push_campaigns" USING btree ("created_at");
  CREATE UNIQUE INDEX IF NOT EXISTS "push_subscriptions_endpoint_idx" ON "push_subscriptions" USING btree ("endpoint");
  CREATE INDEX IF NOT EXISTS "push_subscriptions_updated_at_idx" ON "push_subscriptions" USING btree ("updated_at");
  CREATE INDEX IF NOT EXISTS "push_subscriptions_created_at_idx" ON "push_subscriptions" USING btree ("created_at");
  CREATE INDEX IF NOT EXISTS "payload_locked_documents_rels_push_campaigns_id_idx" ON "payload_locked_documents_rels" USING btree ("push_campaigns_id");
  CREATE INDEX IF NOT EXISTS "payload_locked_documents_rels_push_subscriptions_id_idx" ON "payload_locked_documents_rels" USING btree ("push_subscriptions_id");
  `)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT IF EXISTS "payload_locked_documents_rels_push_subscriptions_fk";
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT IF EXISTS "payload_locked_documents_rels_push_campaigns_fk";
  DROP INDEX IF EXISTS "payload_locked_documents_rels_push_subscriptions_id_idx";
  DROP INDEX IF EXISTS "payload_locked_documents_rels_push_campaigns_id_idx";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN IF EXISTS "push_subscriptions_id";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN IF EXISTS "push_campaigns_id";
  DROP TABLE IF EXISTS "push_subscriptions" CASCADE;
  DROP TABLE IF EXISTS "push_campaigns" CASCADE;
  DROP TYPE IF EXISTS "public"."enum_push_campaigns_status";
  DROP TYPE IF EXISTS "public"."enum_push_campaigns_audience";
  `)
}