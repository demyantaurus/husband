import { MigrateDownArgs, MigrateUpArgs, sql } from '@payloadcms/db-postgres'

/**
 * Incremental migration: review sources, collected board reviews, monitor global.
 * Idempotent so it is safe on Docker (schema may already exist from seed push) and on Vercel.
 */
export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
  DO $$ BEGIN
    CREATE TYPE "public"."enum_review_sources_board" AS ENUM('kufar', 'onliner', 'other');
  EXCEPTION WHEN duplicate_object THEN NULL;
  END $$;

  DO $$ BEGIN
    CREATE TYPE "public"."enum_external_reviews_board" AS ENUM('kufar', 'onliner', 'other');
  EXCEPTION WHEN duplicate_object THEN NULL;
  END $$;

  CREATE TABLE IF NOT EXISTS "review_sources" (
    "id" serial PRIMARY KEY NOT NULL,
    "title" varchar NOT NULL,
    "url" varchar NOT NULL,
    "board" "enum_review_sources_board" DEFAULT 'other' NOT NULL,
    "enabled" boolean DEFAULT true,
    "notes" varchar,
    "baseline_completed" boolean DEFAULT false,
    "last_synced_at" timestamp(3) with time zone,
    "last_found_count" numeric,
    "last_error" varchar,
    "updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
    "created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );

  CREATE TABLE IF NOT EXISTS "external_reviews" (
    "id" serial PRIMARY KEY NOT NULL,
    "author_name" varchar NOT NULL,
    "text" varchar NOT NULL,
    "rating" numeric,
    "board" "enum_external_reviews_board" NOT NULL,
    "source_id" integer NOT NULL,
    "reviewed_at" timestamp(3) with time zone,
    "review_url" varchar,
    "listing_title" varchar,
    "fingerprint" varchar NOT NULL,
    "first_seen_at" timestamp(3) with time zone,
    "notified_at" timestamp(3) with time zone,
    "updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
    "created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );

  CREATE TABLE IF NOT EXISTS "review_monitor" (
    "id" serial PRIMARY KEY NOT NULL,
    "enabled" boolean DEFAULT true,
    "notify_telegram" boolean DEFAULT true,
    "last_run_at" timestamp(3) with time zone,
    "last_run_status" varchar,
    "updated_at" timestamp(3) with time zone,
    "created_at" timestamp(3) with time zone
  );

  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN IF NOT EXISTS "review_sources_id" integer;
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN IF NOT EXISTS "external_reviews_id" integer;

  DO $$ BEGIN
    ALTER TABLE "external_reviews" ADD CONSTRAINT "external_reviews_source_id_review_sources_id_fk"
      FOREIGN KEY ("source_id") REFERENCES "public"."review_sources"("id") ON DELETE set null ON UPDATE no action;
  EXCEPTION WHEN duplicate_object THEN NULL;
  END $$;

  DO $$ BEGIN
    ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_review_sources_fk"
      FOREIGN KEY ("review_sources_id") REFERENCES "public"."review_sources"("id") ON DELETE cascade ON UPDATE no action;
  EXCEPTION WHEN duplicate_object THEN NULL;
  END $$;

  DO $$ BEGIN
    ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_external_reviews_fk"
      FOREIGN KEY ("external_reviews_id") REFERENCES "public"."external_reviews"("id") ON DELETE cascade ON UPDATE no action;
  EXCEPTION WHEN duplicate_object THEN NULL;
  END $$;

  CREATE UNIQUE INDEX IF NOT EXISTS "review_sources_url_idx" ON "review_sources" USING btree ("url");
  CREATE INDEX IF NOT EXISTS "review_sources_updated_at_idx" ON "review_sources" USING btree ("updated_at");
  CREATE INDEX IF NOT EXISTS "review_sources_created_at_idx" ON "review_sources" USING btree ("created_at");
  CREATE INDEX IF NOT EXISTS "external_reviews_source_idx" ON "external_reviews" USING btree ("source_id");
  CREATE UNIQUE INDEX IF NOT EXISTS "external_reviews_fingerprint_idx" ON "external_reviews" USING btree ("fingerprint");
  CREATE INDEX IF NOT EXISTS "external_reviews_updated_at_idx" ON "external_reviews" USING btree ("updated_at");
  CREATE INDEX IF NOT EXISTS "external_reviews_created_at_idx" ON "external_reviews" USING btree ("created_at");
  CREATE INDEX IF NOT EXISTS "payload_locked_documents_rels_review_sources_id_idx" ON "payload_locked_documents_rels" USING btree ("review_sources_id");
  CREATE INDEX IF NOT EXISTS "payload_locked_documents_rels_external_reviews_id_idx" ON "payload_locked_documents_rels" USING btree ("external_reviews_id");
  `)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT IF EXISTS "payload_locked_documents_rels_external_reviews_fk";
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT IF EXISTS "payload_locked_documents_rels_review_sources_fk";
  ALTER TABLE "external_reviews" DROP CONSTRAINT IF EXISTS "external_reviews_source_id_review_sources_id_fk";
  DROP INDEX IF EXISTS "payload_locked_documents_rels_external_reviews_id_idx";
  DROP INDEX IF EXISTS "payload_locked_documents_rels_review_sources_id_idx";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN IF EXISTS "external_reviews_id";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN IF EXISTS "review_sources_id";
  DROP TABLE IF EXISTS "external_reviews" CASCADE;
  DROP TABLE IF EXISTS "review_sources" CASCADE;
  DROP TABLE IF EXISTS "review_monitor" CASCADE;
  DROP TYPE IF EXISTS "public"."enum_external_reviews_board";
  DROP TYPE IF EXISTS "public"."enum_review_sources_board";
  `)
}
