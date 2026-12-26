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