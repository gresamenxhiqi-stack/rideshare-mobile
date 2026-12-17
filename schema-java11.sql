-- Ekzekutoje pas schema-java10.sql në Neon.
ALTER TABLE kerkesat_udhetimi
  DROP CONSTRAINT IF EXISTS kerkesat_udhetimi_status_check;

ALTER TABLE kerkesat_udhetimi
  ADD CONSTRAINT kerkesat_udhetimi_status_check
  CHECK (status IN ('ne_pritje', 'e_pranuar', 'e_refuzuar'));

CREATE TABLE IF NOT EXISTS njoftimet (
  id TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
  github_id TEXT NOT NULL REFERENCES profilet(github_id) ON DELETE CASCADE,
  kerkesa_id TEXT NOT NULL REFERENCES kerkesat_udhetimi(id) ON DELETE CASCADE,
  status TEXT NOT NULL CHECK (status IN ('e_pranuar', 'e_refuzuar')),
  krijuar_me TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  lexuar_me TIMESTAMPTZ,
  UNIQUE (kerkesa_id, status)
);

CREATE INDEX IF NOT EXISTS idx_njoftimet_perdoruesi
  ON njoftimet (github_id, krijuar_me DESC);

SELECT id, github_id, kerkesa_id, status, lexuar_me
FROM njoftimet
ORDER BY krijuar_me DESC;
