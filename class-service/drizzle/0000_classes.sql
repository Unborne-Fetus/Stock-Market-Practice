CREATE TABLE rooms (id TEXT PRIMARY KEY, owner TEXT NOT NULL, expires INTEGER NOT NULL);
--> statement-breakpoint
CREATE TABLE members (room TEXT NOT NULL REFERENCES rooms(id) ON DELETE CASCADE, member TEXT NOT NULL, alias TEXT NOT NULL, result REAL, days INTEGER NOT NULL DEFAULT 0, updated INTEGER NOT NULL, PRIMARY KEY (room,member));
--> statement-breakpoint
CREATE TABLE limits (id TEXT PRIMARY KEY, hits INTEGER NOT NULL, expires INTEGER NOT NULL);
