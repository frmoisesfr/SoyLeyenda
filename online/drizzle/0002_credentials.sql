CREATE TABLE credentials (
  email_key TEXT PRIMARY KEY NOT NULL,
  owner TEXT NOT NULL UNIQUE REFERENCES profiles(owner) ON DELETE CASCADE,
  salt TEXT NOT NULL,
  verifier TEXT NOT NULL,
  recovery_hash TEXT NOT NULL,
  scheme TEXT NOT NULL
);
