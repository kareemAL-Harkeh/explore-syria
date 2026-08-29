import { relations, sql } from "drizzle-orm";
import { pgTable, text, varchar, integer } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: varchar("id")
    .primaryKey()
    .default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
});

export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;

export const regions = pgTable("regions", {
  id: varchar("id", { length: 50 }).primaryKey(),
  name: text("name").notNull(),
  nameArabic: text("name_arabic").notNull(),
  description: text("description").notNull(),
  highlights: text("highlights").array().notNull(),
  imageUrl: text("image_url"),
});

export const insertRegionSchema = createInsertSchema(regions).omit({
  id: true,
});
export type InsertRegion = z.infer<typeof insertRegionSchema>;
export type Region = typeof regions.$inferSelect;

export const cities = pgTable("cities", {
  id: varchar("id", { length: 100 }).primaryKey(),
  regionId: varchar("region_id", { length: 50 })
    .notNull()
    .references(() => regions.id),
  name: text("name").notNull(),
  nameArabic: text("name_arabic").notNull(),
  description: text("description").notNull(),
  imageUrl: text("image_url"),
});

export const insertCitySchema = createInsertSchema(cities).omit({ id: true });
export type InsertCity = z.infer<typeof insertCitySchema>;
export type City = typeof cities.$inferSelect & {
  places?: Place[];
};

export const places = pgTable("places", {
  id: varchar("id")
    .primaryKey()
    .default(sql`gen_random_uuid()`),
  regionId: varchar("region_id", { length: 50 })
    .notNull()
    .references(() => regions.id),
  cityId: varchar("city_id", { length: 100 }),
  name: text("name").notNull(),
  nameArabic: text("name_arabic"),
  description: text("description").notNull(),
  category: text("category").notNull(),
  imageUrl: text("image_url"),
});

export const insertPlaceSchema = createInsertSchema(places).omit({ id: true });
export type InsertPlace = z.infer<typeof insertPlaceSchema>;
export type Place = typeof places.$inferSelect;

export const regionsRelations = relations(regions, ({ many }) => ({
  cities: many(cities),
  places: many(places),
}));

export const citiesRelations = relations(cities, ({ one, many }) => ({
  region: one(regions, {
    fields: [cities.regionId],
    references: [regions.id],
  }),
  places: many(places),
}));

export const placesRelations = relations(places, ({ one }) => ({
  region: one(regions, {
    fields: [places.regionId],
    references: [regions.id],
  }),
  city: one(cities, {
    fields: [places.cityId],
    references: [cities.id],
  }),
}));
