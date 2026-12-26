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