DROP TABLE entries;
--> statement-breakpoint
DROP TABLE entry_details;
--> statement-breakpoint
CREATE TABLE places (
  id TEXT PRIMARY KEY,
  data TEXT NOT NULL
);
--> statement-breakpoint
CREATE TABLE trips (
  id TEXT PRIMARY KEY,
  data TEXT NOT NULL
);
--> statement-breakpoint
CREATE TABLE meta (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL
);
