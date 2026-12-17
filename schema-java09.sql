-- Ekzekutoje pas schema.sql dhe schema-java05.sql në databazën Neon.
CREATE TABLE IF NOT EXISTS preferimet (
  github_id TEXT NOT NULL REFERENCES profilet(github_id) ON DELETE CASCADE,
  udhetim_id TEXT NOT NULL REFERENCES udhetimet(id) ON DELETE CASCADE,
  krijuar_me TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (github_id, udhetim_id)
);

SELECT github_id, udhetim_id, krijuar_me
FROM preferimet
ORDER BY krijuar_me DESC;
