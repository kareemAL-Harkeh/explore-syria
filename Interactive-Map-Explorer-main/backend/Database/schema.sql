-- PostgreSQL schema for Interactive Map Explorer

CREATE TABLE IF NOT EXISTS regions (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  name_arabic TEXT NOT NULL,
  description TEXT NOT NULL,
  highlights TEXT[] NOT NULL,
  image_url TEXT
);

CREATE TABLE IF NOT EXISTS places (
  id TEXT PRIMARY KEY,
  region_id TEXT NOT NULL REFERENCES regions(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  name_arabic TEXT NOT NULL,
  description TEXT NOT NULL,
  category TEXT NOT NULL,
  image_url TEXT
);

-- Optionally insert seed data or use application to populate.
