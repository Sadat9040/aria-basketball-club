-- Canonical player schema used by the active Worker (worker.js).
CREATE TABLE IF NOT EXISTS players (
 id TEXT PRIMARY KEY,
 name TEXT NOT NULL,
 name_en TEXT,
 category TEXT NOT NULL CHECK(category IN ('senior','youth','junior','former')),
 position TEXT,
 position_en TEXT,
 jersey_number TEXT,
 dob TEXT,
 height TEXT,
 basketball_start TEXT,
 joining_year TEXT,
 status TEXT NOT NULL DEFAULT 'current' CHECK(status IN ('current','former')),
 national_team_verified INTEGER NOT NULL DEFAULT 0 CHECK(national_team_verified IN (0,1)),
 national_team_details TEXT,
 national_team_details_en TEXT,
 previous_clubs TEXT,
 previous_clubs_en TEXT,
 awards TEXT,
 awards_en TEXT,
 bio TEXT,
 bio_en TEXT,
 photo_url TEXT,
 created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
 updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS idx_players_national ON players(national_team_verified, category);
CREATE INDEX IF NOT EXISTS idx_players_name ON players(name);
