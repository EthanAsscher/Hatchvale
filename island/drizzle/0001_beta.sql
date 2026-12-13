-- Append-only commit markers. The previous realms row stays available for comparison.
CREATE TABLE hv_commit (
 revision INTEGER PRIMARY KEY, token TEXT NOT NULL UNIQUE, format INTEGER NOT NULL,
 legacy INTEGER NOT NULL, at_ms INTEGER NOT NULL, due INTEGER NOT NULL, actor INTEGER,
 op TEXT NOT NULL, request TEXT UNIQUE, result TEXT
);
--> statement-breakpoint
CREATE TABLE hv_current (
 section TEXT NOT NULL, ref TEXT NOT NULL, revision INTEGER NOT NULL, body TEXT NOT NULL,
 serial TEXT UNIQUE, PRIMARY KEY (section,ref)
);
--> statement-breakpoint
CREATE TABLE hv_history (
 revision INTEGER NOT NULL, section TEXT NOT NULL, ref TEXT NOT NULL, body TEXT,
 PRIMARY KEY (revision,section,ref)
);
--> statement-breakpoint
CREATE TABLE hv_wallet (
 keeper INTEGER NOT NULL, revision INTEGER NOT NULL, at_ms INTEGER NOT NULL, reason TEXT NOT NULL,
 coins INTEGER NOT NULL CHECK(coins>=0), gems INTEGER NOT NULL CHECK(gems>=0),
 delta_coins INTEGER NOT NULL, delta_gems INTEGER NOT NULL, pet INTEGER,
 PRIMARY KEY (keeper,revision)
);
