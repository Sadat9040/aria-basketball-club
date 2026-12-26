CREATE TABLE IF NOT EXISTS players (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  name_en TEXT,
  category TEXT NOT NULL CHECK (category IN ('senior','youth','junior','former')),
  position TEXT,
  position_en TEXT,
  jersey_number TEXT,
  dob TEXT,
  height TEXT,
  basketball_start TEXT,
  joining_year TEXT,
  status TEXT NOT NULL DEFAULT 'current',
  national_team_verified INTEGER NOT NULL DEFAULT 0,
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

 
CREATE TABLE IF NOT EXISTS tournament_announcements (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  title_en TEXT NOT NULL,
  round_name TEXT NOT NULL,
  round_name_en TEXT NOT NULL,
  description TEXT,
  description_en TEXT,
  event_date TEXT NOT NULL,
  event_time TEXT,
  venue TEXT NOT NULL,
  venue_en TEXT NOT NULL,
  teams TEXT,
  teams_en TEXT,
  registration_deadline TEXT,
  contact TEXT,
  contact_en TEXT,
  poster_url TEXT,
  status TEXT NOT NULL DEFAULT 'draft' CHECK(status IN ('draft','published','archived')),
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS idx_tournament_announcements_status_date ON tournament_announcements(status,event_date);



CREATE TABLE IF NOT EXISTS club_content (
 id TEXT PRIMARY KEY,
 type TEXT NOT NULL CHECK(type IN ('coach','team','match','achievement','news')),
 title TEXT NOT NULL,
 title_en TEXT NOT NULL,
 subtitle TEXT,
 subtitle_en TEXT,
 body TEXT,
 body_en TEXT,
 event_date TEXT,
 venue TEXT,
 venue_en TEXT,
 image_url TEXT,
 extra TEXT,
 extra_en TEXT,
 status TEXT NOT NULL DEFAULT 'draft' CHECK(status IN ('draft','published','archived')),
 created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
 updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS idx_club_content_type_status_date ON club_content(type,status,event_date);
