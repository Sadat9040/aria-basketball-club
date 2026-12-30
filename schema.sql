-- Canonical D1 schema for Aria Basketball Club.
-- Keep this file aligned with production schema and ordered migrations.
-- For fresh database setup/documentation only; production migrations remain
-- the source of truth for upgrades. Do not run against a live database blindly.

CREATE TABLE IF NOT EXISTS players (
 id TEXT PRIMARY KEY, name TEXT NOT NULL, name_en TEXT,
 category TEXT NOT NULL CHECK(category IN ('senior','youth','junior','former')),
 position TEXT, position_en TEXT, jersey_number TEXT, dob TEXT, height TEXT,
 basketball_start TEXT, basketball_start_place TEXT, basketball_start_place_en TEXT,
 national_team_selection_year TEXT, national_team_selection_category TEXT,
 national_team_selection_category_en TEXT, national_team_matches TEXT,
 national_team_matches_en TEXT, international_travel TEXT, international_travel_en TEXT,
 tournament_titles TEXT, tournament_titles_en TEXT, joining_year TEXT,
 status TEXT NOT NULL DEFAULT 'current' CHECK(status IN ('current','former')),
 national_team_verified INTEGER NOT NULL DEFAULT 0 CHECK(national_team_verified IN (0,1)),
 national_team_details TEXT, national_team_details_en TEXT, previous_clubs TEXT,
 previous_clubs_en TEXT, awards TEXT, awards_en TEXT, bio TEXT, bio_en TEXT,
 photo_url TEXT, card_number INTEGER UNIQUE, card_issued_at TEXT, card_expires_at TEXT,
 created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
 updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS idx_players_national ON players(national_team_verified,category);
CREATE INDEX IF NOT EXISTS idx_players_name ON players(name);
CREATE UNIQUE INDEX IF NOT EXISTS idx_players_card_number ON players(card_number) WHERE card_number IS NOT NULL;

CREATE TABLE IF NOT EXISTS tournament_announcements (
 id TEXT PRIMARY KEY, title TEXT NOT NULL, title_en TEXT NOT NULL,
 round_name TEXT NOT NULL, round_name_en TEXT NOT NULL,
 description TEXT, description_en TEXT, event_date TEXT NOT NULL, event_time TEXT,
 venue TEXT NOT NULL, venue_en TEXT NOT NULL, teams TEXT, teams_en TEXT,
 registration_deadline TEXT, contact TEXT, contact_en TEXT, poster_url TEXT,
 status TEXT NOT NULL DEFAULT 'draft' CHECK(status IN ('draft','published','archived')),
 created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
 updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS idx_tournament_announcements_status_date ON tournament_announcements(status,event_date);

CREATE TABLE IF NOT EXISTS club_content (
 id TEXT PRIMARY KEY,
 type TEXT NOT NULL CHECK(type IN ('history','staff','coach','referee','team','match','achievement','news','gallery','sponsor')),
 title TEXT NOT NULL, title_en TEXT NOT NULL, subtitle TEXT, subtitle_en TEXT,
 body TEXT, body_en TEXT, event_date TEXT, venue TEXT, venue_en TEXT,
 image_url TEXT, extra TEXT, extra_en TEXT,
 status TEXT NOT NULL DEFAULT 'draft' CHECK(status IN ('draft','published','archived')),
 created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
 updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS idx_club_content_type_status_date ON club_content(type,status,event_date);

CREATE TABLE IF NOT EXISTS admin_users (
 id TEXT PRIMARY KEY, email TEXT NOT NULL UNIQUE COLLATE NOCASE,
 password_hash TEXT NOT NULL, password_salt TEXT NOT NULL,
 role TEXT NOT NULL CHECK(role IN ('owner','editor')),
 active INTEGER NOT NULL DEFAULT 1, totp_enabled INTEGER NOT NULL DEFAULT 0, totp_secret_enc TEXT, totp_pending_enc TEXT, totp_last_step INTEGER NOT NULL DEFAULT 0, created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE UNIQUE INDEX IF NOT EXISTS idx_admin_single_owner ON admin_users(role) WHERE role='owner';

CREATE TABLE IF NOT EXISTS admin_sessions (
 id TEXT PRIMARY KEY, user_id TEXT NOT NULL REFERENCES admin_users(id) ON DELETE CASCADE,
 token_hash TEXT NOT NULL UNIQUE, expires_at TEXT NOT NULL,
 created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS idx_admin_sessions_expiry ON admin_sessions(expires_at);

CREATE TABLE IF NOT EXISTS admin_login_attempts (
 id INTEGER PRIMARY KEY AUTOINCREMENT, email TEXT NOT NULL, ip_address TEXT NOT NULL,
 success INTEGER NOT NULL DEFAULT 0, attempted_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS idx_admin_login_attempts_recent ON admin_login_attempts(email,ip_address,attempted_at,success);

CREATE TABLE IF NOT EXISTS admin_activity_log (
 id TEXT PRIMARY KEY, user_id TEXT, user_email TEXT NOT NULL, user_role TEXT NOT NULL,
 action TEXT NOT NULL, entity_type TEXT NOT NULL, entity_id TEXT, summary TEXT NOT NULL,
 created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE IF NOT EXISTS admin_trash (
 id TEXT PRIMARY KEY, entity_type TEXT NOT NULL, entity_id TEXT NOT NULL,
 title TEXT NOT NULL, record_json TEXT NOT NULL, deleted_by_email TEXT NOT NULL,
 deleted_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS membership_applications (
 id TEXT PRIMARY KEY, name TEXT NOT NULL, phone TEXT NOT NULL, email TEXT NOT NULL DEFAULT '',
 category TEXT NOT NULL, position TEXT NOT NULL DEFAULT '', age TEXT NOT NULL DEFAULT '',
 message TEXT NOT NULL DEFAULT '', status TEXT NOT NULL DEFAULT 'pending',
 created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP, player_id TEXT
);
CREATE UNIQUE INDEX IF NOT EXISTS idx_membership_player_id ON membership_applications(player_id) WHERE player_id IS NOT NULL;

CREATE TABLE IF NOT EXISTS contact_messages (
 id TEXT PRIMARY KEY, name TEXT NOT NULL, email TEXT NOT NULL, subject TEXT NOT NULL,
 message TEXT NOT NULL, status TEXT NOT NULL DEFAULT 'unread',
 created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE IF NOT EXISTS site_settings (
 setting_key TEXT PRIMARY KEY, value_json TEXT NOT NULL,
 updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS academy_programs (
 id TEXT PRIMARY KEY, title_fa TEXT NOT NULL, title_en TEXT NOT NULL,
 age_group_fa TEXT NOT NULL, age_group_en TEXT NOT NULL,
 description_fa TEXT NOT NULL DEFAULT '', description_en TEXT NOT NULL DEFAULT '',
 schedule_fa TEXT NOT NULL DEFAULT '', schedule_en TEXT NOT NULL DEFAULT '',
 venue_fa TEXT NOT NULL DEFAULT '', venue_en TEXT NOT NULL DEFAULT '',
 status TEXT NOT NULL DEFAULT 'draft' CHECK(status IN ('draft','published','archived')),
 created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP, updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS idx_academy_programs_status ON academy_programs(status,created_at);
CREATE TABLE IF NOT EXISTS academy_applications (
 id TEXT PRIMARY KEY, program_id TEXT, name TEXT NOT NULL, phone TEXT NOT NULL,
 email TEXT NOT NULL DEFAULT '', age TEXT NOT NULL DEFAULT '', message TEXT NOT NULL DEFAULT '',
 status TEXT NOT NULL DEFAULT 'pending' CHECK(status IN ('pending','contacted','accepted','rejected')),
 created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
 FOREIGN KEY(program_id) REFERENCES academy_programs(id) ON DELETE SET NULL
);
CREATE INDEX IF NOT EXISTS idx_academy_applications_status ON academy_applications(status,created_at);


-- Anonymous aggregate page-view counts. No visitor identifiers are stored.
CREATE TABLE IF NOT EXISTS site_analytics_daily (
 day TEXT NOT NULL, section TEXT NOT NULL, views INTEGER NOT NULL DEFAULT 0,
 PRIMARY KEY(day,section)
);
CREATE INDEX IF NOT EXISTS idx_site_analytics_day ON site_analytics_daily(day);

CREATE TABLE IF NOT EXISTS admin_login_challenges (
 token_hash TEXT PRIMARY KEY, user_id TEXT NOT NULL REFERENCES admin_users(id) ON DELETE CASCADE,
 purpose TEXT NOT NULL CHECK(purpose IN ('login','enroll')), expires_at TEXT NOT NULL,
 attempts INTEGER NOT NULL DEFAULT 0, created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE IF NOT EXISTS admin_totp_recovery_codes (
 id TEXT PRIMARY KEY, user_id TEXT NOT NULL REFERENCES admin_users(id) ON DELETE CASCADE,
 code_hash TEXT NOT NULL, used_at TEXT, created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
