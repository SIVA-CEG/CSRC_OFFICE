ALTER TABLE training.training_proceedings
  ADD COLUMN IF NOT EXISTS status            VARCHAR(20) NOT NULL DEFAULT 'draft',
  ADD COLUMN IF NOT EXISTS completed_at      TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS completed_by_name VARCHAR(150);

CREATE INDEX IF NOT EXISTS idx_training_proceedings_status
  ON training.training_proceedings (status);