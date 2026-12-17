CREATE TABLE player_sessions (
  token_hash TEXT PRIMARY KEY NOT NULL,
  owner TEXT NOT NULL REFERENCES credentials(owner) ON DELETE CASCADE,
  generation TEXT NOT NULL,
  expires INTEGER NOT NULL
);
