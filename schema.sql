CREATE TABLE IF NOT EXISTS players (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  name_en TEXT,
  category TEXT NOT NULL CHECK (category IN ('senior','youth','junior','former')),
  position TEXT,
  jersey_number TEXT,
  dob TEXT,
  height TEXT,
  basketball_start TEXT,
  joining_year TEXT,
  status TEXT NOT NULL DEFAULT 'current',
  national_team_verified INTEGER NOT NULL DEFAULT 0,
  national_team_details TEXT,
  previous_clubs TEXT,
  awards TEXT,
  bio TEXT,
  photo_url TEXT,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS idx_players_national ON players(national_team_verified, category);
CREATE INDEX IF NOT EXISTS idx_players_name ON players(name);
