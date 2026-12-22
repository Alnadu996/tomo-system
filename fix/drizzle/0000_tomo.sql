CREATE TABLE tomo_workspaces (owner TEXT PRIMARY KEY,rev INTEGER NOT NULL,payload TEXT NOT NULL);
--> statement-breakpoint
CREATE TABLE tomo_access (token TEXT PRIMARY KEY, owner TEXT NOT NULL, actor TEXT NOT NULL, expires INTEGER NOT NULL);
