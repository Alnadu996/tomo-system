CREATE TABLE IF NOT EXISTS customer_accounts (id TEXT PRIMARY KEY, username TEXT NOT NULL UNIQUE, display_name TEXT NOT NULL, salt TEXT NOT NULL, verifier TEXT NOT NULL, iterations INTEGER NOT NULL);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS account_sessions (token_hash TEXT PRIMARY KEY, principal TEXT NOT NULL, subject TEXT NOT NULL, expires INTEGER NOT NULL);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS auth_throttle (bucket TEXT PRIMARY KEY, count INTEGER NOT NULL, expires INTEGER NOT NULL);
