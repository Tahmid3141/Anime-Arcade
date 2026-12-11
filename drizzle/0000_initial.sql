CREATE TYPE "project_format" AS ENUM ('showreel','short_9_16','video_16_9');
--> statement-breakpoint
CREATE TYPE "project_category" AS ENUM ('anime_amv','viral_short','long_form','commercial','motion_graphics');
--> statement-breakpoint
CREATE TYPE "inquiry_type" AS ENUM ('shorts_pack','long_form_youtube','amv_edit','commercial_reel','retainer');
--> statement-breakpoint
CREATE TYPE "inquiry_status" AS ENUM ('new','reviewed','quoted','booked','archived');
--> statement-breakpoint
CREATE TYPE "message_sender" AS ENUM ('client','admin');
--> statement-breakpoint
CREATE TYPE "availability_status" AS ENUM ('available','limited','booked');
--> statement-breakpoint

CREATE TABLE "user" (
  "id" text PRIMARY KEY NOT NULL, "name" text NOT NULL, "email" text NOT NULL UNIQUE,
  "emailVerified" boolean DEFAULT false NOT NULL, "image" text, "role" text DEFAULT 'user' NOT NULL,
  "createdAt" timestamp NOT NULL DEFAULT now(), "updatedAt" timestamp NOT NULL DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "session" (
  "id" text PRIMARY KEY NOT NULL, "expiresAt" timestamp NOT NULL, "token" text NOT NULL UNIQUE,
  "createdAt" timestamp NOT NULL DEFAULT now(), "updatedAt" timestamp NOT NULL DEFAULT now(),
  "ipAddress" text, "userAgent" text, "userId" text NOT NULL REFERENCES "user"("id") ON DELETE CASCADE
);
--> statement-breakpoint
CREATE INDEX "session_user_id_idx" ON "session" ("userId");
--> statement-breakpoint
CREATE TABLE "account" (
  "id" text PRIMARY KEY NOT NULL, "accountId" text NOT NULL, "providerId" text NOT NULL,
  "userId" text NOT NULL REFERENCES "user"("id") ON DELETE CASCADE,
  "accessToken" text, "refreshToken" text, "idToken" text, "accessTokenExpiresAt" timestamp,
  "refreshTokenExpiresAt" timestamp, "scope" text, "password" text,
  "createdAt" timestamp NOT NULL DEFAULT now(), "updatedAt" timestamp NOT NULL DEFAULT now()
);
--> statement-breakpoint
CREATE INDEX "account_user_id_idx" ON "account" ("userId");
--> statement-breakpoint
CREATE TABLE "verification" (
  "id" text PRIMARY KEY NOT NULL, "identifier" text NOT NULL, "value" text NOT NULL,
  "expiresAt" timestamp NOT NULL, "createdAt" timestamp DEFAULT now(), "updatedAt" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE INDEX "verification_identifier_idx" ON "verification" ("identifier");
--> statement-breakpoint

CREATE TABLE "projects" (
  "id" text PRIMARY KEY NOT NULL, "slug" text NOT NULL UNIQUE, "title" text NOT NULL,
  "youtube_url" text NOT NULL, "youtube_id" text NOT NULL, "format" "project_format" NOT NULL,
  "category" "project_category" NOT NULL, "tools_used" text[] DEFAULT ARRAY[]::text[] NOT NULL,
  "view_count" integer DEFAULT 0 NOT NULL, "view_count_display" text DEFAULT '—' NOT NULL,
  "duration_label" text, "custom_thumbnail_url" text,
  "role_description" text DEFAULT 'Creator edit for Anime Arcade.' NOT NULL,
  "editing_breakdown" text DEFAULT 'Production notes have not been added yet.' NOT NULL,
  "is_featured" boolean DEFAULT false NOT NULL, "is_showreel" boolean DEFAULT false NOT NULL,
  "sort_order" integer DEFAULT 0 NOT NULL, "is_published" boolean DEFAULT true NOT NULL,
  "created_at" timestamptz DEFAULT now() NOT NULL, "updated_at" timestamptz DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE INDEX "projects_format_published_idx" ON "projects" ("format","is_published");
--> statement-breakpoint
CREATE INDEX "projects_sort_idx" ON "projects" ("sort_order");
--> statement-breakpoint
CREATE TABLE "editor_tools" (
  "id" text PRIMARY KEY NOT NULL, "name" text NOT NULL UNIQUE, "category" text NOT NULL,
  "badge_label" text NOT NULL, "workflow_summary" text NOT NULL, "sort_order" integer DEFAULT 0 NOT NULL
);
--> statement-breakpoint
CREATE TABLE "inquiries" (
  "id" text PRIMARY KEY NOT NULL, "inquiry_number" text NOT NULL UNIQUE, "client_name" text NOT NULL,
  "client_email" text NOT NULL, "contact_handle" text, "project_type" "inquiry_type" NOT NULL,
  "budget_range" text, "turnaround_needs" text, "reference_url" text, "brief" text NOT NULL,
  "status" "inquiry_status" DEFAULT 'new' NOT NULL, "visitor_id" text NOT NULL, "utm_source" text,
  "created_at" timestamptz DEFAULT now() NOT NULL, "updated_at" timestamptz DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE INDEX "inquiries_status_created_idx" ON "inquiries" ("status","created_at");
--> statement-breakpoint
CREATE INDEX "inquiries_visitor_created_idx" ON "inquiries" ("visitor_id","created_at");
--> statement-breakpoint
CREATE TABLE "inquiry_messages" (
  "id" text PRIMARY KEY NOT NULL, "inquiry_id" text NOT NULL REFERENCES "inquiries"("id") ON DELETE CASCADE,
  "sender_type" "message_sender" NOT NULL, "body" text NOT NULL, "email_message_id" text,
  "created_at" timestamptz DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE INDEX "inquiry_messages_inquiry_id_idx" ON "inquiry_messages" ("inquiry_id");
--> statement-breakpoint
CREATE TABLE "testimonials" (
  "id" text PRIMARY KEY NOT NULL, "client_name" text NOT NULL, "client_role" text, "quote" text NOT NULL,
  "project_ref_id" text REFERENCES "projects"("id") ON DELETE SET NULL,
  "is_published" boolean DEFAULT false NOT NULL, "sort_order" integer DEFAULT 0 NOT NULL
);
--> statement-breakpoint
CREATE TABLE "analytics_events" (
  "id" text PRIMARY KEY NOT NULL, "event_name" text NOT NULL, "visitor_id" text NOT NULL,
  "session_id" text NOT NULL, "project_id" text REFERENCES "projects"("id") ON DELETE SET NULL,
  "page_path" text NOT NULL, "device_type" text, "referrer_channel" text, "utm_source" text,
  "properties" jsonb DEFAULT '{}'::jsonb NOT NULL, "created_at" timestamptz DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE INDEX "analytics_events_name_created_idx" ON "analytics_events" ("event_name","created_at");
--> statement-breakpoint
CREATE INDEX "analytics_events_visitor_idx" ON "analytics_events" ("visitor_id");
--> statement-breakpoint
CREATE TABLE "analytics_daily_rollups" (
  "id" text PRIMARY KEY NOT NULL, "date" timestamptz NOT NULL, "metric_key" text NOT NULL,
  "dimension" text DEFAULT 'all' NOT NULL, "count" integer DEFAULT 0 NOT NULL,
  "metadata" jsonb DEFAULT '{}'::jsonb NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX "analytics_daily_unique_idx" ON "analytics_daily_rollups" ("date","metric_key","dimension");
--> statement-breakpoint
CREATE TABLE "site_settings" (
  "id" integer PRIMARY KEY DEFAULT 1, "channel_name" text DEFAULT 'Anime Arcade 2.0' NOT NULL,
  "channel_handle" text DEFAULT '@AnimeArcade-NDC' NOT NULL,
  "channel_url" text DEFAULT 'https://www.youtube.com/@AnimeArcade-NDC' NOT NULL,
  "showreel_youtube_url" text, "availability_status" "availability_status" DEFAULT 'available' NOT NULL,
  "contact_email" text, "whatsapp_handle" text, "discord_handle" text,
  "default_theme" text DEFAULT 'arcade-obsidian' NOT NULL, "updated_at" timestamptz DEFAULT now() NOT NULL
);
--> statement-breakpoint
