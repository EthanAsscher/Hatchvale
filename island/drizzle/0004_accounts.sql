CREATE TABLE account (
  uid TEXT PRIMARY KEY NOT NULL,
  handle TEXT UNIQUE NOT NULL,
  digest TEXT NOT NULL,
  salt TEXT NOT NULL,
  recovery TEXT UNIQUE NOT NULL,
  joined INTEGER NOT NULL
);
CREATE TABLE session (
  token_hash TEXT PRIMARY KEY NOT NULL,
  uid TEXT NOT NULL REFERENCES account(uid) ON DELETE CASCADE,
  expires INTEGER NOT NULL
);
CREATE INDEX session_uid ON session(uid);
CREATE INDEX session_expiry ON session(expires);
CREATE TABLE transfer (
  code_hash TEXT PRIMARY KEY NOT NULL,
  uid TEXT UNIQUE NOT NULL,
  keeper INTEGER UNIQUE NOT NULL
);
CREATE TABLE hv_install (
  id INTEGER PRIMARY KEY CHECK(id=1),
  world TEXT NOT NULL
);
