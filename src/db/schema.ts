import {
  boolean,
  integer,
  jsonb,
  pgEnum,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
  index
} from "drizzle-orm/pg-core";
import { sql } from "drizzle-orm";

const id = () => text("id").primaryKey().$defaultFn(() => crypto.randomUUID());
const createdAt = () => timestamp("created_at", { withTimezone: true }).notNull().defaultNow();
const updatedAt = () => timestamp("updated_at", { withTimezone: true }).notNull().defaultNow();

export const projectFormat = pgEnum("project_format", ["showreel", "short_9_16", "video_16_9"]);
export const projectCategory = pgEnum("project_category", ["anime_amv", "viral_short", "long_form", "commercial", "motion_graphics"]);
export const inquiryType = pgEnum("inquiry_type", ["shorts_pack", "long_form_youtube", "amv_edit", "commercial_reel", "retainer"]);
export const inquiryStatus = pgEnum("inquiry_status", ["new", "reviewed", "quoted", "booked", "archived"]);
export const messageSender = pgEnum("message_sender", ["client", "admin"]);
export const availability = pgEnum("availability_status", ["available", "limited", "booked"]);

// Better Auth tables. Keep default model/field names aligned with its Drizzle adapter.
export const users = pgTable("user", {
  id: id(), name: text("name").notNull(), email: text("email").notNull().unique(),
  emailVerified: boolean("emailVerified").notNull().default(false), image: text("image"),
  role: text("role").notNull().default("user"), createdAt: timestamp("createdAt").notNull().defaultNow(),
  updatedAt: timestamp("updatedAt").notNull().defaultNow()
});
export const sessions = pgTable("session", {
  id: id(), expiresAt: timestamp("expiresAt").notNull(), token: text("token").notNull().unique(),
  createdAt: timestamp("createdAt").notNull().defaultNow(), updatedAt: timestamp("updatedAt").notNull().defaultNow(),
  ipAddress: text("ipAddress"), userAgent: text("userAgent"), userId: text("userId").notNull().references(() => users.id, { onDelete: "cascade" })
}, (t) => [index("session_user_id_idx").on(t.userId)]);
export const accounts = pgTable("account", {
  id: id(), accountId: text("accountId").notNull(), providerId: text("providerId").notNull(),
  userId: text("userId").notNull().references(() => users.id, { onDelete: "cascade" }),
  accessToken: text("accessToken"), refreshToken: text("refreshToken"), idToken: text("idToken"),
  accessTokenExpiresAt: timestamp("accessTokenExpiresAt"), refreshTokenExpiresAt: timestamp("refreshTokenExpiresAt"),
  scope: text("scope"), password: text("password"), createdAt: timestamp("createdAt").notNull().defaultNow(),
  updatedAt: timestamp("updatedAt").notNull().defaultNow()
}, (t) => [index("account_user_id_idx").on(t.userId)]);
export const verifications = pgTable("verification", {
  id: id(), identifier: text("identifier").notNull(), value: text("value").notNull(),
  expiresAt: timestamp("expiresAt").notNull(), createdAt: timestamp("createdAt").defaultNow(), updatedAt: timestamp("updatedAt").defaultNow()
}, (t) => [index("verification_identifier_idx").on(t.identifier)]);

export const projects = pgTable("projects", {
  id: id(), slug: text("slug").notNull().unique(), title: text("title").notNull(),
  youtubeUrl: text("youtube_url").notNull(), youtubeId: text("youtube_id").notNull(),
  format: projectFormat("format").notNull(), category: projectCategory("category").notNull(),
  toolsUsed: text("tools_used").array().notNull().default(sql`ARRAY[]::text[]`),
  viewCount: integer("view_count").notNull().default(0), viewCountDisplay: text("view_count_display").notNull().default("—"),
  durationLabel: text("duration_label"), customThumbnailUrl: text("custom_thumbnail_url"),
  roleDescription: text("role_description").notNull().default("Creator edit for Anime Arcade."),
  editingBreakdown: text("editing_breakdown").notNull().default("Production notes have not been added yet."),
  isFeatured: boolean("is_featured").notNull().default(false), isShowreel: boolean("is_showreel").notNull().default(false),
  sortOrder: integer("sort_order").notNull().default(0), isPublished: boolean("is_published").notNull().default(true),
  createdAt: createdAt(), updatedAt: updatedAt()
}, (t) => [index("projects_format_published_idx").on(t.format, t.isPublished), index("projects_sort_idx").on(t.sortOrder)]);

export const editorTools = pgTable("editor_tools", {
  id: id(), name: text("name").notNull().unique(), category: text("category").notNull(),
  badgeLabel: text("badge_label").notNull(), workflowSummary: text("workflow_summary").notNull(),
  sortOrder: integer("sort_order").notNull().default(0)
});

export const inquiries = pgTable("inquiries", {
  id: id(), inquiryNumber: text("inquiry_number").notNull().unique(), clientName: text("client_name").notNull(),
  clientEmail: text("client_email").notNull(), contactHandle: text("contact_handle"),
  projectType: inquiryType("project_type").notNull(), budgetRange: text("budget_range"),
  turnaroundNeeds: text("turnaround_needs"), referenceUrl: text("reference_url"), brief: text("brief").notNull(),
  status: inquiryStatus("status").notNull().default("new"), visitorId: text("visitor_id").notNull(),
  utmSource: text("utm_source"), createdAt: createdAt(), updatedAt: updatedAt()
}, (t) => [index("inquiries_status_created_idx").on(t.status, t.createdAt), index("inquiries_visitor_created_idx").on(t.visitorId, t.createdAt)]);

export const inquiryMessages = pgTable("inquiry_messages", {
  id: id(), inquiryId: text("inquiry_id").notNull().references(() => inquiries.id, { onDelete: "cascade" }),
  senderType: messageSender("sender_type").notNull(), body: text("body").notNull(),
  emailMessageId: text("email_message_id"), createdAt: createdAt()
}, (t) => [index("inquiry_messages_inquiry_id_idx").on(t.inquiryId)]);

export const testimonials = pgTable("testimonials", {
  id: id(), clientName: text("client_name").notNull(), clientRole: text("client_role"),
  quote: text("quote").notNull(), projectRefId: text("project_ref_id").references(() => projects.id, { onDelete: "set null" }),
  isPublished: boolean("is_published").notNull().default(false), sortOrder: integer("sort_order").notNull().default(0)
});

export const analyticsEvents = pgTable("analytics_events", {
  id: id(), eventName: text("event_name").notNull(), visitorId: text("visitor_id").notNull(),
  sessionId: text("session_id").notNull(), projectId: text("project_id").references(() => projects.id, { onDelete: "set null" }),
  pagePath: text("page_path").notNull(), deviceType: text("device_type"), referrerChannel: text("referrer_channel"),
  utmSource: text("utm_source"), properties: jsonb("properties").$type<Record<string, unknown>>().notNull().default({}),
  createdAt: createdAt()
}, (t) => [index("analytics_events_name_created_idx").on(t.eventName, t.createdAt), index("analytics_events_visitor_idx").on(t.visitorId)]);

export const analyticsDailyRollups = pgTable("analytics_daily_rollups", {
  id: id(), date: timestamp("date", { withTimezone: true }).notNull(), metricKey: text("metric_key").notNull(),
  dimension: text("dimension").notNull().default("all"), count: integer("count").notNull().default(0),
  metadata: jsonb("metadata").$type<Record<string, unknown>>().notNull().default({})
}, (t) => [uniqueIndex("analytics_daily_unique_idx").on(t.date, t.metricKey, t.dimension)]);

export const siteSettings = pgTable("site_settings", {
  id: integer("id").primaryKey().default(1), channelName: text("channel_name").notNull().default("Anime Arcade 2.0"),
  channelHandle: text("channel_handle").notNull().default("@AnimeArcade-NDC"),
  channelUrl: text("channel_url").notNull().default("https://www.youtube.com/@AnimeArcade-NDC"),
  showreelYoutubeUrl: text("showreel_youtube_url"), availabilityStatus: availability("availability_status").notNull().default("available"),
  contactEmail: text("contact_email"), whatsappHandle: text("whatsapp_handle"), discordHandle: text("discord_handle"),
  defaultTheme: text("default_theme").notNull().default("arcade-obsidian"), updatedAt: updatedAt()
});

export const authSchema = { user: users, session: sessions, account: accounts, verification: verifications };
