CREATE TABLE scores (
  day TEXT NOT NULL,
  owner TEXT NOT NULL REFERENCES profiles(owner),
  points INTEGER NOT NULL,
  wins INTEGER NOT NULL,
  balance INTEGER NOT NULL,
  PRIMARY KEY(day, owner)
);
