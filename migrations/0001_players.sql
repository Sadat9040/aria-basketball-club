CREATE TABLE IF NOT EXISTS players (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  category TEXT NOT NULL CHECK (category IN ('senior','youth','junior','former')),
  position TEXT,
  jersey_number INTEGER,
  dob TEXT,
  height_cm INTEGER,
  basketball_start_year INTEGER,
  joining_year INTEGER,
  status TEXT NOT NULL DEFAULT 'current' CHECK (status IN ('current','former')),
  national_team_verified INTEGER NOT NULL DEFAULT 0 CHECK (national_team_verified IN (0,1)),
  national_team_details TEXT,
  previous_clubs TEXT,
  awards TEXT,
  bio TEXT,
  photo_url TEXT,
  published INTEGER NOT NULL DEFAULT 0 CHECK (published IN (0,1)),
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS idx_players_national ON players(national_team_verified, published, category);
CREATE INDEX IF NOT EXISTS idx_players_name ON players(name);
