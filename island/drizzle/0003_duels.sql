CREATE TABLE hv_duels (
  code TEXT PRIMARY KEY,
  k INTEGER NOT NULL,
  seed INTEGER NOT NULL,
  public INTEGER NOT NULL,
  expires INTEGER NOT NULL,
  start INTEGER,
  host TEXT NOT NULL,
  guest TEXT,
  home TEXT NOT NULL,
  away TEXT,
  hrev INTEGER NOT NULL DEFAULT 0,
  grev INTEGER NOT NULL DEFAULT 0,
  forfeited INTEGER
);
--> statement-breakpoint
CREATE INDEX hv_duels_queue ON hv_duels (k, public, guest, expires);
--> statement-breakpoint
CREATE INDEX hv_duels_expiry ON hv_duels (expires);
