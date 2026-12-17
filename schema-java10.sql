-- Ekzekutoje pas schema.sql dhe schema-java05.sql në Neon.
CREATE TABLE IF NOT EXISTS kerkesat_udhetimi (
  id TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
  udhetim_id TEXT NOT NULL REFERENCES udhetimet(id) ON DELETE CASCADE,
  udhetar_id TEXT NOT NULL REFERENCES profilet(github_id) ON DELETE CASCADE,
  status TEXT NOT NULL DEFAULT 'ne_pritje'
    CHECK (status IN ('ne_pritje', 'e_pranuar')),
  krijuar_me TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  perditesuar_me TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (udhetim_id, udhetar_id)
);

CREATE INDEX IF NOT EXISTS idx_kerkesat_udhetimi_udhetimi
  ON kerkesat_udhetimi (udhetim_id);

SELECT id, udhetim_id, udhetar_id, status
FROM kerkesat_udhetimi
ORDER BY perditesuar_me DESC;
