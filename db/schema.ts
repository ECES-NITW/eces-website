import { sql } from "drizzle-orm";
import { index, integer, sqliteTable, text, uniqueIndex } from "drizzle-orm/sqlite-core";

export const events = sqliteTable("events", {
  // The slug is fixed once created because registrations refer to it.
  slug: text("slug").primaryKey(),
  title: text("title").notNull(),
  theme: text("theme").notNull().default(""),
  short: text("short").notNull().default(""),
  detail: text("detail").notNull().default(""),
  // Stored as plain "YYYY-MM-DD" and "HH:MM" (campus local time) so they never shift between timezones.
  date: text("date"),
  time: text("time"),
  venue: text("venue"),
  registrationOpen: integer("registration_open", { mode: "boolean" }).notNull().default(true),
  visible: integer("visible", { mode: "boolean" }).notNull().default(true),
  sortOrder: integer("sort_order").notNull().default(0),
  createdAt: integer("created_at", { mode: "timestamp" }).notNull().default(sql`(unixepoch())`),
  updatedAt: integer("updated_at", { mode: "timestamp" }).notNull().default(sql`(unixepoch())`),
});

export const eventRegistrations = sqliteTable(
  "event_registrations",
  {
    id: text("id").primaryKey(),
    eventSlug: text("event_slug").notNull(),
    name: text("name").notNull(),
    // Kept as text: roll numbers mix letters and digits (e.g. 23ECB0A12).
    rollNumber: text("roll_number").notNull(),
    phone: text("phone").notNull(),
    year: text("year"),
    branch: text("branch"),
    section: text("section"),
    createdAt: integer("created_at", { mode: "timestamp" }).notNull().default(sql`(unixepoch())`),
  },
  (table) => [uniqueIndex("event_registrations_event_roll_number_unique").on(table.eventSlug, table.rollNumber)],
);

export const recruitmentSettings = sqliteTable("recruitment_settings", {
  cohort: integer("cohort").primaryKey(),
  acceptingApplications: integer("accepting_applications", { mode: "boolean" }).notNull().default(false),
  deadline: integer("deadline"),
});

export const recruitmentApplications = sqliteTable("recruitment_applications", {
  rollNumber: text("roll_number").primaryKey().notNull(),
  name: text("name").notNull(),
  email: text("email").notNull(),
  section: text("section").notNull(),
  phone: text("phone").notNull(),
  preferredRoles: text("preferred_roles", { mode: "json" }).$type<string[]>().notNull(),
  teamRole: text("team_role").notNull(),
  answers: text("answers", { mode: "json" }).$type<string[]>().notNull(),
  createdAt: integer("created_at", { mode: "timestamp" }).notNull().default(sql`(unixepoch())`),
});

export const organizerInvites = sqliteTable("organizer_invites", {
  tokenHash: text("token_hash").primaryKey(),
  email: text("email").notNull(),
  expiresAt: integer("expires_at").notNull(),
});

export const organizerPasskeys = sqliteTable("organizer_passkeys", {
  id: text("id").primaryKey(),
  email: text("email").notNull(),
  userHandle: text("user_handle").notNull(),
  publicKey: text("public_key").notNull(),
  counter: integer("counter").notNull(),
});

export const organizerChallenges = sqliteTable("organizer_challenges", {
  id: text("id").primaryKey(),
  challenge: text("challenge").notNull(),
  inviteHash: text("invite_hash"),
  userHandle: text("user_handle"),
  expiresAt: integer("expires_at").notNull(),
}, (table) => [index("organizer_challenges_expires").on(table.expiresAt)]);

export const organizerSessions = sqliteTable("organizer_sessions", {
  tokenHash: text("token_hash").primaryKey(),
  passkeyId: text("passkey_id").notNull()
    .references(() => organizerPasskeys.id, { onDelete: "cascade" }),
  expiresAt: integer("expires_at").notNull(),
}, (table) => [index("organizer_sessions_expires").on(table.expiresAt)]);
