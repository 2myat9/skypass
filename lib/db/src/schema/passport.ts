import { sql } from "drizzle-orm";
import { boolean, date, index, pgTable, text, timestamp, uuid } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import type { z } from "zod/v4";

export const passportProfiles = pgTable("passport_profiles", {
  userId: text("user_id").primaryKey(),
  name: text("name").notNull().default("Bee"),
  photoPath: text("photo_path").notNull().default("default"),
  homeCountry: text("home_country"),
  onboardingComplete: boolean("onboarding_complete").notNull().default(false),
  issuedOn: date("issued_on", { mode: "string" }).notNull().default(sql`CURRENT_DATE`),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export const passportFlights = pgTable("passport_flights", {
  id: uuid("id").defaultRandom().primaryKey(),
  userId: text("user_id").notNull().references(() => passportProfiles.userId, { onDelete: "cascade" }),
  from: text("from_airport").notNull(),
  to: text("to_airport").notNull(),
  date: date("arrival_date", { mode: "string" }).notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
}, table => [index("passport_flights_owner_date_idx").on(table.userId, table.date)]);

export const insertPassportProfileSchema = createInsertSchema(passportProfiles).omit({ updatedAt: true });
export const insertPassportFlightSchema = createInsertSchema(passportFlights).omit({
  id: true, createdAt: true, updatedAt: true,
});
export type PassportProfile = typeof passportProfiles.$inferSelect;
export type PassportFlight = typeof passportFlights.$inferSelect;
export type InsertPassportFlight = z.infer<typeof insertPassportFlightSchema>;
