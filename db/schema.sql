-- lat and lng are private: no public endpoint may return them.
CREATE TABLE IF NOT EXISTS reports (
  id         SERIAL PRIMARY KEY,
  area_id    TEXT NOT NULL,
  seen_on    DATE NOT NULL,
  lat        DOUBLE PRECISION NOT NULL,
  lng        DOUBLE PRECISION NOT NULL,
  group_type TEXT NOT NULL CHECK (group_type IN ('herd', 'lone elephant')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS reports_seen_on ON reports (seen_on);
