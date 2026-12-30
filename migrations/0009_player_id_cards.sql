-- Automatically issue each player a unique Aria ID-card number and one-year validity.
ALTER TABLE players ADD COLUMN card_number INTEGER;
ALTER TABLE players ADD COLUMN card_issued_at TEXT;
ALTER TABLE players ADD COLUMN card_expires_at TEXT;

UPDATE players
SET card_number = (
  SELECT COUNT(*) FROM players AS p2
  WHERE p2.created_at < players.created_at
     OR (p2.created_at = players.created_at AND p2.id <= players.id)
)
WHERE card_number IS NULL;

UPDATE players
SET card_issued_at = COALESCE(card_issued_at, date('now')),
    card_expires_at = COALESCE(card_expires_at, date(COALESCE(card_issued_at, date('now')), '+1 year'));

CREATE UNIQUE INDEX IF NOT EXISTS idx_players_card_number ON players(card_number);
