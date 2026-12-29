-- Add the international referee content type without losing existing club records.
-- This rebuild is safe for databases that already contain coach/team/match content.
PRAGMA foreign_keys=OFF;
BEGIN TRANSACTION;

CREATE TABLE club_content_new (
 id TEXT PRIMARY KEY,
 type TEXT NOT NULL CHECK(type IN ('history','staff','coach','referee','team','match','achievement','news','gallery')),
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

INSERT INTO club_content_new (
 id,type,title,title_en,subtitle,subtitle_en,body,body_en,event_date,
 venue,venue_en,image_url,extra,extra_en,status,created_at,updated_at
)
SELECT
 id,type,title,title_en,subtitle,subtitle_en,body,body_en,event_date,
 venue,venue_en,image_url,extra,extra_en,status,created_at,updated_at
FROM club_content;

DROP TABLE club_content;
ALTER TABLE club_content_new RENAME TO club_content;
CREATE INDEX IF NOT EXISTS idx_club_content_type_status_date ON club_content(type,status,event_date);

COMMIT;
PRAGMA foreign_keys=ON;
