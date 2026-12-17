-- Ekzekutoje pas schema-java11.sql në Neon.
-- schema.sql e ka këtë kontroll në instalimet e reja; shtoje vetëm nëse mungon.
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM pg_constraint
    WHERE conrelid = 'udhetimet'::regclass
      AND contype = 'c'
      AND pg_get_constraintdef(oid) LIKE '%vende >= 0%'
  ) THEN
    ALTER TABLE udhetimet
      ADD CONSTRAINT udhetimet_vende_nonnegative_check CHECK (vende >= 0);
  END IF;
END
$$;
